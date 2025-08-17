'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

if (SmartVizX.RegisterScript === undefined) {
    SmartVizX.RegisterScript = [];
}

SmartVizX.RegisterScript.push(function(_app) {
    var Script = pc.createScript('SmartVizX.SceneNode');

    Script.extend({
        constructor: function() {

            var collisionShapes = [];
            var rigidbody;
            var swapCull = false;
            var displayText = '';

            var scope = this;

            scope.SceneNode_destroyInternal = function() {
                scope = undefined;
            }

            scope.SceneNode_initializeInternal = function() {
            }

            scope.SceneNode_updateInternal = function(_dt) {
                if (SmartVizX.Settings.showDebugCollision && scope.entity.collision && scope.entity.collision.enabled)    {
                    if (scope.entity.collision.data.shape instanceof Ammo.btCompoundShape)  {
                        //SmartVizX.Settings.drawDebugBox(entity.collision.halfExtents, entity.collision.offset.clone().add(entity.getPosition()), entity.getRotation(), SmartVizX.Settings.DebugCollisionColor);
                        var shpeCount = collisionShapes.length;
                        for (var i = 0; i < shpeCount; i++) {
                            var currShape = collisionShapes[i];
                            var pos = new pc.Vec3();
                            var rot = new pc.Quat();
                            var scale = new pc.Vec3();
                            var transform = scope.entity.getWorldTransform();
                            //SmartVizX.Utils.decomposition(transform, pos, scale, rot);
                            transform.decomposition(pos, rot, scale);
                            var offset = transform.transformVector(currShape.offset);
                            SmartVizX.Settings.drawDebugBox(currShape.halfExtents, offset, transform, SmartVizX.Settings.DebugCollisionColor);
                            //SmartVizX.Settings.drawDebugBound(scope.entity.collision.getBounds(), SmartVizX.Settings.DebugCollisionBoundColor);
                        }
                    }
                }
            }

            scope.SceneNode_getChildEntityByNameInternal = function(_childName) {
                return scope.entity.findByPath(_childName);
            }

            scope.SceneNode_setPhysicsEnabledInternal = function(_enabled) {
                if (scope.entity.collision) {
                    scope.entity.collision.enabled = _enabled;
                }
                if (scope.entity.rigidbody) {
                    scope.entity.collision.enabled = _enabled;
                }
            }

            //'radius' if present, it is either a cylinder or sphere
            //'height' if present with 'radius' then a cylinder otherwise sphere
            //'width' if present without the above then a cube
            //'width' and 'height' box with 'width' and 'height' and depth same as 'height'
            //'width', 'height' and 'depth' is a box
            //'material' physics material of the body
            //'mass' mass of the body
            //'fixedRotation' for fixed rotation
            //'offset' is offset position
            scope.SceneNode_addPhysicsInternal = function(_parameters) {
                var shape = null;
                var offset = pc.Vec3.ZERO.clone();
                var transform = scope.entity.getWorldTransform();
                var det = SmartVizX.Utils.determinant(transform);
                var collision;

                if (scope.entity.collision == undefined || scope.entity.collision == null)    {
                    collision = scope.entity.addComponent('collision', {type: "compound"});
                }
                else {
                    collision = scope.entity.collision;
                }

                if (_parameters['offset'])
                    offset.copy(_parameters['offset']);

                if (det < 0.0)  {
                    var pos = new pc.Vec3();
                    var rot = new pc.Quat();
                    var scale = new pc.Vec3();
                    var transform = (scope.entity.getWorldTransform()).clone();
                    transform.decomposition(pos, rot, scale);
                    var rbTransform = new pc.Mat4();
                    rbTransform.setIdentity();
                    rbTransform.setTRS(pos, rot, new pc.Vec3(Math.abs(scale.x), Math.abs(scale.y), Math.abs(scale.z)));
                    transform.invert();
                    transform.mul(rbTransform);
                    offset = transform.getTranslation();
                }

                if (_parameters['radius']) {
                    var radius = _parameters['radius'];
                    if (_parameters['height']) {
                        var height = _parameters['height'];
                        if (_parameters['type'] == 'capsule') {
                            collision.addChildShape({type: "capsule", radius: radius, height: height, axis: _parameters['axis'] ? _parameters['axis']: 1,  offset: offset});
                            collisionShapes.push({halfExtents: new pc.Vec3(radius, height, radius), offset: offset});
                        }
                        else {
                            collision.addChildShape({type: "cylinder", radius: radius, height: height, axis: _parameters['axis'] ? _parameters['axis']: 1,  offset: offset});
                            collisionShapes.push({halfExtents: new pc.Vec3(radius, height, radius), offset: offset});
                        }
                    } else {
                        collision.addChildShape({type: "sphere", radius: radius, offset: offset});
                        collisionShapes.push({halfExtents: new pc.Vec3(radius, radius, radius), offset: offset});
                    }
                } else if (_parameters['width']) {
                    var width = _parameters['width'] ? _parameters['width'] : (_parameters['height'] ? _parameters['height'] : (_parameters['depth'] ? _parameters['depth'] : 0.0));
                    var height = _parameters['height'] ? _parameters['height'] : (_parameters['depth'] ? _parameters['depth'] : width);
                    var depth = _parameters['depth'] ? _parameters['depth'] : width;
                    if (width > 0.0 && height > 0.0 && depth > 0.0) {
                        var pos = new pc.Vec3();
                        var rot = new pc.Quat();
                        var scale = new pc.Vec3();
                        var entRot = scope.entity.getRotation();
                        transform.decomposition(pos, rot, scale);

                        var halfExtents = new pc.Vec3(width, height, depth);
                        //halfExtents = transform.transformVector(halfExtents);
                        halfExtents.x = Math.abs(halfExtents.x * scale.x);
                        halfExtents.y = Math.abs(halfExtents.y * scale.y);
                        halfExtents.z = Math.abs(halfExtents.z * scale.z);

                        collision.addChildShape({type: "box", halfExtents: halfExtents, offset: offset});
                        collisionShapes.push({halfExtents: halfExtents, offset: offset});
                    }
                }

                // add a rigidbody component so that other objects collide with it
                if (scope.entity.rigidbody == undefined || scope.entity.rigidbody == null)  {
                    rigidbody = scope.entity.addComponent("rigidbody", {
                            type: _parameters['rigidBodyType'] ? _parameters['rigidBodyType'] : "static",
                            restitution: _parameters['restitution'] ? _parameters['restitution'] : 0.5
                        });
                }
                else {
                    rigidbody = scope.entity.rigidbody;
                }
            }

            scope.SceneNode_setSwapCullInternal = function(_swap)   {
                swapCull = _swap;
            }

            scope.SceneNode_getSwapCullInternal = function()    {
                return swapCull;
            }

            scope.SceneNode_setDisplayTextInternal = function(_text)   {
                displayText = _text;
            }

            scope.SceneNode_getDisplayTextInternal = function()   {
                return displayText
            }
        }
    });

    Script.prototype.initialize = function() {
        this.constructor();
        this.SceneNode_initializeInternal();
    }

    Script.prototype.update = function(_dt) {
        this.SceneNode_updateInternal(_dt);
    }

    Script.prototype.destroy = function() {
        this.SceneNode_destroyInternal();
    }

    // swap method called for script hot-reloadig
    // inherit your script state here
    Script.prototype.swap = function(_old) {

    }

    Script.prototype.addPhysics = function(_parameters) {
        this.SceneNode_addPhysicsInternal(_parameters);
    }

    Script.prototype.setPhysicsEnabled = function(_enabled) {
        this.SceneNode_setPhysicsEnabledInternal(_enabled);
    }

    Script.prototype.getChildEntityByName = function(_childName) {
        return this.SceneNode_getChildEntityByNameInternal(_childName);
    }

    Script.prototype.setSwapCull = function(_swap)  {
         this.SceneNode_setSwapCullInternal(_swap);
    }

    Script.prototype.getSwapCull = function()  {
         return this.SceneNode_getSwapCullInternal();
    }

    Script.prototype.setDisplayText = function(_text)  {
        this.SceneNode_setDisplayTextInternal(_text);
    }

    Script.prototype.getDisplayText = function()   {
        return this.SceneNode_getDisplayTextInternal();
    }
});
