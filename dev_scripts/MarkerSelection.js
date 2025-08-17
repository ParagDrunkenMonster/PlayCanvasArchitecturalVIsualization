'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.MARKER_DISTANCE = 20.0;
SmartVizX.HIGHLIGHT_MAX_SCALE = 1.4;
SmartVizX.HIGHLIGHT_SCALE_SPEED = 10.2;

SmartVizX.MarkerSelection = function(_pcApp, _textureManager, _cameraController, _markerInfo, _path)   {
    var playCanvasApp = _pcApp;
    var textureManager = _textureManager;
    var markerInfo = _markerInfo;
    var cameraController = _cameraController;
    var path = _path;
    var planeEntity;
    var planeComponent;
    var loadArrowTry = 0;
    var tryToLoadDefaultArrow = false;
    var requiredArrowFile = undefined;
    var arrowTexture;

    var collQuadVerts;
    var highlight = false;
    var startScale;
    var currHighlightScale = 1.0;

    var markerMaterial = undefined;
    var originalMaterial;

    var sphereRotation;

    var scope = this;

    (function() {
        sphereRotation = pc.Quat.IDENTITY.clone();
        loadArrowTry = 0;
        tryToLoadDefaultArrow = false;
        if (markerInfo.mainElement && markerInfo.mainElement.prefabName && markerInfo.mainElement.prefabName != '') {
            //TODO: use prefab name
            requiredArrowFile = SmartVizX.Utils.makePath(path, markerInfo.mainElement.prefabName + '.png');
            textureManager.loadTexture(requiredArrowFile, onArrowLoaded, function(_err, _url, _usrData) {
                tryToLoadDefaultArrow = true;
            });
        }
    })();

    scope.MarkerSelection_destroyInternal = function()   {
        if (planeComponent) {
            planeComponent.material = originalMaterial;
        }
        if (markerMaterial) {
            markerMaterial.destroy();
        }

        if (planeEntity)    {
            planeEntity.destroy();
            playCanvasApp.root.removeChild(planeEntity);
        }

        planeComponent = undefined;
        markerMaterial = undefined;
        planeEntity = undefined;
        markerInfo = undefined;
        playCanvasApp = undefined;
        scope = undefined;
        textureManager = undefined;
        path = undefined;
        requiredArrowFile = undefined;
        collQuadVerts = undefined;
    }

    scope.MarkerSelection_updateInternal = function(_dt)   {
        if (tryToLoadDefaultArrow)    {
            if (loadArrowTry == 0)  {
                textureManager.loadTexture(SmartVizX.Utils.makePath(SmartVizX.Settings.CommonTexturesDirectory, 'Arrow.png'), onArrowLoaded, function(_err, _url, _usrData) {
                    onArrowLoadFailed('Unable to find arrow texture', _url, _userData);
                });
                loadArrowTry++;
            }
            else {
                onArrowLoadFailed('Unable to find arrow texture', _url, undefined);
            }
            tryToLoadDefaultArrow = false;
        }

        if (planeEntity)    {
            if (highlight)  {
                if (currHighlightScale < SmartVizX.HIGHLIGHT_MAX_SCALE)
                {
                    currHighlightScale += (SmartVizX.HIGHLIGHT_MAX_SCALE - currHighlightScale) * SmartVizX.HIGHLIGHT_SCALE_SPEED * _dt;
                }
                else {
                    currHighlightScale = SmartVizX.HIGHLIGHT_MAX_SCALE;
                }
            }
            else {
                //startScale = planeEntity.getLocalScale().clone();
                if (currHighlightScale > 1.0)
                {
                    currHighlightScale += (1.0 - currHighlightScale) * SmartVizX.HIGHLIGHT_SCALE_SPEED * _dt;
                }
                else {
                    currHighlightScale = 1.0;
                }
            }

            var newScale = startScale.clone();
            newScale.scale(currHighlightScale);
            planeEntity.setLocalScale(newScale);
        }

        updateRotation();
    }

    var look = new pc.Mat4();
    function updateRotation()  {
        if (planeEntity)    {
            var camEnt = cameraController.getCameraEntity();
            /*var cosAngle = pc.Vec3.UP.dot(camEnt.forward);
            cosAngle = pc.math.clamp(cosAngle, -1.0, 1.0);
            var angle = Math.acos(cosAngle) * pc.math.RAD_TO_DEG;

            var rot = new pc.Quat();
            rot.setFromAxisAngle(camEnt.right, angle);*/

            //if (SmartVizX.Utils.isVROn && SmartVizX.Utils.isVROn())    {
                var camPos = camEnt.getPosition();
                var entPos = planeEntity.getPosition();

                look.setLookAt(camPos, entPos, pc.Vec3.UP);
                var rot = new pc.Quat();
                rot.setFromMat4(look);

                var right = new pc.Vec3(1.0, 0.0, 0.0);
                right = rot.transformVector(right);

                var upRot = new pc.Quat();
                upRot.setFromAxisAngle(right, 90.0);

                upRot.mul(rot);

                planeEntity.setRotation(upRot);
            /*}
            else {
                var camRot = camEnt.getRotation();
                var rot = new pc.Quat();
                rot.setFromAxisAngle(pc.Vec3.RIGHT, 90.0);
                camRot.mul(rot);
                //camRot.invert();

                planeEntity.setRotation(camRot);
            }*/
        }
    }

    function onArrowLoaded(_tex, _url, _usrData)   {

        arrowTexture = _tex;

        planeEntity = new pc.Entity();
        planeComponent = planeEntity.addComponent("model", {type: "plane"});
        planeEntity.setPosition(0, 0, 0);
        planeEntity.setLocalScale(new pc.Vec3(2.0, 2.0, 2.0));
        playCanvasApp.root.addChild(planeEntity);

        if (markerMaterial) {
            markerMaterial.destroy();
        }
        else {
            originalMaterial = planeComponent.material;
        }

        collQuadVerts = [new pc.Vec3(-0.5, 0.0, -0.5), new pc.Vec3(-0.5, 0.0, 0.5), new pc.Vec3(0.5, 0.0, 0.5), new pc.Vec3(0.5, 0.0, -0.5)];

        markerMaterial = new pc.BasicMaterial();
        markerMaterial.color.set(1, 1, 1, 1);
        markerMaterial.cull = pc.CULLFACE_NONE;
        markerMaterial.colorMap = _tex;
        markerMaterial.blendType = pc.BLEND_NORMAL;
        //markerMaterial.alphaTest = 128;
        markerMaterial.update();

        planeComponent.material = markerMaterial;

        startScale = planeEntity.getLocalScale().clone();
        currHighlightScale = 1.0;

        _pcApp = undefined;
        _markerInfo = undefined;
        _cameraController = undefined;
        _textureManager = undefined;
        _path = undefined;

        updateRotation();
        updatePositionLocal(sphereRotation);
        //scope.MarkerSelection_updatePositionInternal(sphereRotation);
    }

    function onArrowLoadFailed(_err, _url, _usrData)   {
        console.log(_err);
    }

    scope.MarkerSelection_trySelectingInternal = function(_mousePosition, _outData)
    {
        if (planeEntity == undefined || planeEntity == null || collQuadVerts == undefined || collQuadVerts == null)
            return;

        _outData.dist = -1.0;

        var camEnt = cameraController.getCameraEntity();

        var start = camEnt.camera.screenToWorld(_mousePosition.x, _mousePosition.y, camEnt.camera.nearClip);
        var end = camEnt.camera.screenToWorld(_mousePosition.x, _mousePosition.y, camEnt.camera.farClip);

        end.sub(start);
        end.normalize();
        var camRay = new pc.Ray(start, end);

        /*Camera cam = Camera.main;
        Transform camTransform = cam.transform;
        if (Settings.IsVREnabled())
        {
            camRay = new Ray(camTransform.position, camTransform.forward);
        }
        else
        {
            camRay = cam.ScreenPointToRay(Input.mousePosition);
        }*/

        var intRes = {};
        if (SmartVizX.Utils.intersectRayQuad(camRay, collQuadVerts, planeEntity.getWorldTransform(), intRes)) {
            intRes.intPoint.sub(planeEntity.getPosition());
            _outData.dist = intRes.intPoint.length();
            //console.log("Hover : " + markerInfo.name);
            return true;
        }

        return false;
    }

    scope.MarkerSelection_setHighlightInternal = function(_highlight)   {
        highlight = _highlight;
    }

    scope.MarkerSelection_getMarkerTypeInternal = function()    {
        return markerInfo.markerType;
    }

    scope.MarkerSelection_getNextNodeInternal = function()  {
        return markerInfo.nextNode;
    }

    function updatePositionLocal(_sphereRotation)   {
        sphereRotation = _sphereRotation;
        if (planeEntity)    {
            var camEnt = cameraController.getCameraEntity();
            var pos = camEnt.getPosition();

            var tempForward = new pc.Vec3(markerInfo.localPosition.x, markerInfo.localPosition.y, -markerInfo.localPosition.z);
            tempForward.normalize();
            //tempForward.z = -tempForward.z;
            //tempForward.x = -tempForward.x;

            tempForward = _sphereRotation.transformVector(tempForward);
            tempForward.scale(SmartVizX.MARKER_DISTANCE);
            tempForward.add(pos);

            pos.add(tempForward);

            planeEntity.setPosition(pos);
        }
    }

    scope.MarkerSelection_updatePositionInternal = function(_sphereRotation)   {
        updatePositionLocal(_sphereRotation);
    }
}

SmartVizX.MarkerSelection.prototype.destroy = function()  {
    return this.MarkerSelection_destroyInternal();
}

SmartVizX.MarkerSelection.prototype.update = function(_dt)  {
    return this.MarkerSelection_updateInternal(_dt);
}

SmartVizX.MarkerSelection.prototype.trySelecting = function(_mousePosition, _outData)  {
    return this.MarkerSelection_trySelectingInternal(_mousePosition, _outData);
}

SmartVizX.MarkerSelection.prototype.setHighlight = function(_highlight)  {
    return this.MarkerSelection_setHighlightInternal(_highlight);
}

SmartVizX.MarkerSelection.prototype.getMarkerType = function()   {
    return this.MarkerSelection_getMarkerTypeInternal();
}

SmartVizX.MarkerSelection.prototype.getNextNode = function()   {
    return this.MarkerSelection_getNextNodeInternal();
}

SmartVizX.MarkerSelection.prototype.updatePosition = function(_sphereRot)   {
    return this.MarkerSelection_updatePositionInternal(_sphereRot);
}
