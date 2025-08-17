'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

if (SmartVizX.RegisterScript === undefined) {
    SmartVizX.RegisterScript = [];
}

SmartVizX.RegisterScript.push(function(_app) {
    var Script = pc.createScript('SmartVizX.CharacterController');
    Script.attributes.add('height', {default: 1});
    Script.attributes.add('radius', {default: 0.25});
    Script.attributes.add('force', {default: 15});
    Script.attributes.add('lookSensitivity', {default: 0.5});
    Script.attributes.add('inputHandler', {default: null});

    Script.extend({
        constructor: function() {
            var dir = new pc.Vec3();
            var move = false;
            var collision;
            var headNode;
            var debugCamMesh;
            var localEulerAngles = pc.Vec3.ZERO.clone();

            var scope = this;

            scope.CharacterController_initializeInternal = function() {
                scope.inputHandler.addOnEvent('onMoveForward', onMoveForward);
                scope.inputHandler.addOnEvent('onMoveBackward', onMoveBackward);
                scope.inputHandler.addOnEvent('onMoveLeft', onMoveLeft);
                scope.inputHandler.addOnEvent('onMoveRight', onMoveRight);
                scope.inputHandler.addOnEvent('onTouchMove', onTouchMove);

                headNode = new pc.Entity();
                scope.entity.addChild(headNode);
                var localPos = new pc.Vec3(0.0, scope.height * 0.5, 0.0);
                headNode.setLocalPosition(localPos);

                if (SmartVizX.Settings.showDebugCollision && scope.entity.collision && scope.entity.collision.enabled)    {
                    debugCamMesh = new pc.Entity();
                    debugCamMesh.addComponent("model", {
                        type: "cone", axis: 2
                    });

                    debugCamMesh.model.model.meshInstances[0].material = SmartVizX.Settings.debugPathFollowerMaterial;
                    debugCamMesh.enabled = true;
                    debugCamMesh.setLocalScale(new pc.Vec3(0.25, 0.5, 0.25));
                    SmartVizX.Settings.debugMeshPool.addDebugMesh(debugCamMesh);
                }
            }

            scope.CharacterController_destroyInternal = function() {
                scope.entity.removeChild(headNode);
                headNode.destroy();

                scope.inputHandler.removeOnEvent(onMoveForward);
                scope.inputHandler.removeOnEvent(onMoveBackward);
                scope.inputHandler.removeOnEvent(onMoveLeft);
                scope.inputHandler.removeOnEvent(onMoveRight);
                scope.inputHandler.removeOnEvent(onTouchMove);
                delete scope.inputHandler;
                scope = undefined;
            }

            scope.CharacterController_updateInternal = function(_dt) {
                if (collision == null || collision == undefined)  {
                    collision = scope.entity.collision;
                }
                else {
                    if (SmartVizX.Settings.showDebugCollision && scope.entity.collision && scope.entity.collision.enabled)    {
                        if (scope.entity.collision.data.shape)  {
                            var data = collision.data;
                            var pos = new pc.Vec3();
                            var rot = new pc.Quat();
                            var scale = new pc.Vec3();
                            var transform = scope.entity.getWorldTransform();
                            transform.decomposition(pos, rot, scale);
                            SmartVizX.Settings.drawDebugBox(new pc.Vec3(data.radius, data.height,data.radius), transform.transformVector(data.offset), transform, SmartVizX.Settings.DebugCollisionColor);

                            if (debugCamMesh)   {
                                debugCamMesh.setPosition(headNode.getPosition());
                                var offsetRot = new pc.Quat();
                                offsetRot.setFromAxisAngle(pc.Vec3.RIGHT, -90);
                                var attachRot = headNode.getRotation().clone();
                                attachRot.mul(offsetRot);
                                debugCamMesh.setRotation(attachRot);
                            }
                        }
                    }
                }

                if (move)   {
                    dir.y = 0.0;
                    dir.normalize();
                    dir.scale(scope.force);
                    scope.entity.rigidbody.applyForce(dir);
                    dir.x = 0.0;
                    dir.y = 0.0;
                    dir.z = 0.0;
                    move = false;
                }
            }

            function onMoveForward(_data) {
                var forward = headNode.getRotation().transformVector(pc.Vec3.FORWARD);
                dir.add(forward);
                move = true;
            }

            function onMoveBackward(_data)   {
                var forward = headNode.getRotation().transformVector(pc.Vec3.FORWARD);
                forward.scale(-1.0);
                dir.add(forward);
                move = true;
            }

            function onMoveLeft(_data)   {
                var right = headNode.getRotation().transformVector(pc.Vec3.RIGHT);
                right.scale(-1.0);
                dir.add(right);
                move = true;
            }

            function onMoveRight(_data)  {
                var right = headNode.getRotation().transformVector(pc.Vec3.RIGHT);
                //right.scale(-1.0);
                dir.add(right);
                move = true;
            }

            function onTouchMove(_data) {
                //scope.entity.eulers.x -= scope.lookSensitivity * _data.deltaX;
                //scope.entity.eulers.y -= scope.lookSensitivity * _data.deltaY;
                localEulerAngles.x -= scope.lookSensitivity * _data.deltaY;
                localEulerAngles.y -= scope.lookSensitivity * _data.deltaX;
                localEulerAngles.x = SmartVizX.Utils.angleClamp(localEulerAngles.x);
                localEulerAngles.y = SmartVizX.Utils.angleClamp(localEulerAngles.y);
                localEulerAngles.z = 0.0;
                headNode.setLocalEulerAngles(localEulerAngles);
            }

            scope.CharacterController_teleportInternal = function(_position)    {
                scope.entity.rigidbody.teleport(_position.x, _position.y, _position.z);
            }

            scope.CharacterController_setHeadRotationInternal = function(_rot)  {
                headNode.setRotation(_rot);
            }

            scope.CharacterController_getHeadEntityInternal = function()    {
                return headNode;
            }
        }
    });

    Script.prototype.initialize = function() {
        this.constructor();
        this.CharacterController_initializeInternal();
    }

    Script.prototype.update = function(_dt) {
        this.CharacterController_updateInternal(_dt);
    }

    Script.prototype.destroy = function() {
        this.CharacterController_destroyInternal();
    }

    Script.prototype.teleport = function(_position) {
        this.CharacterController_teleportInternal(_position);
    }

    Script.prototype.setHeadRotation = function(_rot) {
        this.CharacterController_setHeadRotationInternal(_rot);
    }

    Script.prototype.getHeadEntity = function() {
        return this.CharacterController_getHeadEntityInternal();
    }

    // swap method called for script hot-reloadig
    // inherit your script state here
    Script.prototype.swap = function(_old) {

    }
});
