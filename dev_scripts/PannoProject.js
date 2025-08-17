'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.PannoProject = function(_pcApp, _textureManager, _pannoSphere, _ipHandler, _cameraController, _vivizUI, _path)   {
    var playCanvasApp = _pcApp;
    var inputHandler = _ipHandler;
    var path = _path;
    var pannoSphere = _pannoSphere;
    var photoSphereMeshInst;
    var vivizUI = _vivizUI;
    var textureManager = _textureManager;
    var sceneData = undefined;
    var cameraController = _cameraController;
    var mouseOverSelected = undefined;
    var gotoTouchDownSelected = false;
    var touchDownSelected = undefined;
    var photoSphereMaterial;
    var photoSphereOriginalMaterial;
    var allowResetCameraDir = true;
    var camStartRotation;
    var currNode;

    var allMarkers = [];
    var allTextures = [];

    var loaded = false;

    var scope = this;

    (function() {
        photoSphereMeshInst = _pannoSphere.getPanoSphereMeshInst();
        photoSphereOriginalMaterial = photoSphereMeshInst.material;

        var fullPath = SmartVizX.Utils.makePath(path, 'PannoMarkers.xml');
        loaded = false;
        sceneData = new SmartVizX.PannoSceneData(fullPath, onProjectLoaded, onProjectLoadFailed);

        inputHandler.addOnEvent('onTouchMove', onTouchMove);
        inputHandler.addOnEvent('onTouchDown', onTouchDown);
        inputHandler.addOnEvent('onTouchUp', onTouchUp);
        inputHandler.addOnEvent('onPointerMove', onPointerMove);
        inputHandler.addOnEvent('onTouchCancel', onTouchCancel);

        vivizUI.addOnEvent('onFadedToBlack', onFadedToBlack);
        vivizUI.addOnEvent('onFadedToTransparent', onFadedToTransparent);

        gotoTouchDownSelected = false;

        _pcApp = undefined;
        _path = undefined;
        _textureManager = undefined;
        _pannoSphere = undefined;
        _ipHandler = undefined;
        _cameraController = undefined;
        _vivizUI = undefined;
    })();

    scope.Project_destroyInternal = function()   {
        photoSphereMeshInst.material = photoSphereOriginalMaterial;

        if (photoSphereMaterial)   {
            photoSphereMaterial.destroy();
        }
        if (sceneData)  {
            sceneData.destroy();
        }

        textureManager = undefined;
        destroyAllMarkers();
        photoSphereMeshInst = undefined;
        sceneData = undefined;
        playCanvasApp = undefined;
        path = undefined;
        scope = undefined;
        if (inputHandler)   {
            inputHandler.removeOnEvent(onTouchMove);
            inputHandler.removeOnEvent(onPointerMove);
            inputHandler.removeOnEvent(onTouchDown);
            inputHandler.removeOnEvent(onTouchUp);
            inputHandler.removeOnEvent(onTouchCancel);
        }

        vivizUI.removeOnEvent(onFadedToBlack);
        vivizUI.removeOnEvent(onFadedToTransparent);

        pannoSphere = undefined;
        inputHandler = undefined;
        cameraController = undefined;
        mouseOverSelected = undefined;
        touchDownSelected = undefined;
    }

    scope.Project_updateInternal = function(_dt)    {
        if (loaded) {
            var markerCount = allMarkers.length;
            for (var i = 0; i < markerCount; i++)   {
                allMarkers[i].update(_dt);
            }
        }
    }

    function onProjectLoaded()  {
        loaded = true;
        var entryPoint = sceneData.getEntryPoint();
        var originalTextureList = sceneData.getAllImages();
        allTextures = {};
        for (var k in originalTextureList){
            if (originalTextureList.hasOwnProperty(k)) {
                allTextures[k] = originalTextureList[k]
            }
        }
        loadNextTexture();
        gotoNode(entryPoint);
    }

    function loadNextTexture()  {
        if (path && sceneData)  {
            var keys = Object.keys(allTextures);
            if (keys.length > 0)    {
                var currTex = allTextures[keys[0]];
                delete allTextures[keys[0]];
                var texURL = SmartVizX.Utils.makePath(path, currTex.fileName);
                textureManager.loadTexture(texURL, function(_tex, _url, _usrData)    {
                    loadNextTexture();
                });
            }
        }
    }

    function onProjectLoadFailed(err)  {
        loaded = false;
    }

    function gotoNode(nodeName) {
        var allImages = sceneData.getAllImages();
        var allNodes = sceneData.getAllNodes();

        currNode = allNodes[nodeName];
        if (currNode)   {
            if (currNode.image && allImages[currNode.image])    {
                var imageData = allImages[currNode.image];
                if (imageData.fileName) {
                    var texURL = SmartVizX.Utils.makePath(path, imageData.fileName);
                    if (!textureManager.isLoaded(texURL))   {
                        vivizUI.setLoadingVisible(true);
                    }
                    textureManager.loadTexture(texURL, function(_tex, _url, _usrData)    {
                        if (photoSphereMaterial)   {
                            photoSphereMaterial.destroy();
                        }

                        photoSphereMaterial = new pc.BasicMaterial();
                        photoSphereMaterial.colorMap = _tex;
                        photoSphereMaterial.update();
                        photoSphereMeshInst.material = photoSphereMaterial;
                        destroyAllMarkers();

                        if (currNode.allMarkers)    {
                            var count = currNode.allMarkers.length;
                            for (var i = 0; i < count; i++) {
                                var newMarker = new SmartVizX.MarkerSelection(playCanvasApp, textureManager, cameraController, currNode.allMarkers[i], path);
                                allMarkers.push(newMarker);
                            }
                        }

                        setRotationToNode(currNode);

                        vivizUI.fadeToTransparent();
                        vivizUI.setLoadingVisible(false);

                    }, function(_err, _url, _usrData)   {
                        console.error(_err);
                    }, currNode.image);
                }
            }
        }
    }

    function onTouchDown(_touchData)    {
        if (gotoTouchDownSelected)
            return;

        TrySelectingMouseOverMarker(_touchData);

        var prvDist = -1.0;
        touchDownSelected = undefined;
        var markerCount = allMarkers.length;
        for (var i = 0; i < markerCount; i++)   {
            var currMarker = allMarkers[i];
            var newDist = -1;
            var selectionData = {};
            if (currMarker.trySelecting(_touchData, selectionData)) {
                newDist = selectionData.dist;
                if (newDist >= 0 && (newDist < prvDist || prvDist < 0.0))   {
                    prvDist = newDist;
                    touchDownSelected = currMarker;
                }
            }
        }
    }

    function onTouchUp(_touchData)  {
        if (gotoTouchDownSelected)
            return;

        if (touchDownSelected)  {
            var prvDist = -1.0;
            var selected = undefined;
            var markerCount = allMarkers.length;
            for (var i = 0; i < markerCount; i++)   {
                var currMarker = allMarkers[i];
                var newDist = -1;
                var selectionData = {};
                if (currMarker.trySelecting(_touchData, selectionData)) {
                    newDist = selectionData.dist;
                    if (newDist >= 0 && (newDist < prvDist || prvDist < 0.0))   {
                        prvDist = newDist;
                        selected = currMarker;
                    }
                }
            }

            if (touchDownSelected == selected)  {
                if (selected.getMarkerType() == SmartVizX.PannoSceneData.MarkerType.eMT_Connection)   {
                    if (selected.getNextNode() != undefined && selected.getNextNode() != null && selected.getNextNode() != "")  {
                        gotoTouchDownSelected = true;
                        vivizUI.fadeToBlack(true);
                        cameraController.setPannoTourStatePause(true);
                        //ChangeCrossHairToDefaultTexture();
                    }
                }
                else {
                    /*if (m_SelectedInfoMarker == selected)
                    {
                        if (selected.InfoShowing == false)
                            selected.ShowInfo(true);
                        else
                            selected.ShowInfo(false);
                    }
                    else
                    {
                        if (m_SelectedInfoMarker != null)
                        {
                            if (m_SelectedInfoMarker.InfoShowing == true)
                                m_SelectedInfoMarker.ShowInfo(false);
                        }

                        if (selected.InfoShowing == false)
                            selected.ShowInfo(true);
                        else
                            selected.ShowInfo(false);
                    }

                    m_SelectedInfoMarker = selected;*/
                }
            }
        }

        if (mouseOverSelected)  {
            mouseOverSelected.setHighlight(false);
            mouseOverSelected = undefined;
        }
    }

    function onTouchCancel(_touchData)  {
        touchDownSelected = undefined;
    }

    function onTouchMove(_touchData)  {

    }

    function onPointerMove(_touchData)    {
        if (gotoTouchDownSelected)
            return;

        if (TrySelectingMouseOverMarker(_touchData))    {

        }
    }

    function TrySelectingMouseOverMarker(_touchData)  {
        var prvDist = -1.0;
        var selected = null;
        var returnVal = false;
        var markerCount = allMarkers.length;
        for (var i = 0; i < markerCount; i++)   {
            var currMarker = allMarkers[i];
            var newDist = -1;
            var selectionData = {};
            if (currMarker.trySelecting(_touchData, selectionData)) {
                newDist = selectionData.dist;
                if (newDist >= 0 && (newDist < prvDist || prvDist < 0.0))   {
                    prvDist = newDist;
                    selected = currMarker;
                    returnVal = true;
                }
            }
        }

        if (mouseOverSelected != selected)  {
            if (mouseOverSelected)  {
                mouseOverSelected.setHighlight(false);
                /*if (m_CrossHair != null &&(selected == null || selected == undefined)) {
                    ChangeCrossHairToDefaultTexture();
                }*/
            }
            else if (selected)  {
                selected.setHighlight(true);
                //ChangeCrossHairTexture();
            }

            mouseOverSelected = selected;
        }

        return returnVal;
    }

    function destroyAllMarkers()    {
        var markerCount = allMarkers.length;
        for (var i = 0; i < markerCount; i++)   {
            allMarkers[i].destroy();
            allMarkers[i] = undefined;
        }
        allMarkers = [];
    }

    function onFadedToBlack()   {
        if (touchDownSelected)  {
            if (gotoTouchDownSelected)  {
                gotoNode(touchDownSelected.getNextNode());
            }
            gotoTouchDownSelected = false;
        }
    }

    function onFadedToTransparent()   {
        if (cameraController) {
            cameraController.setPannoTourStatePause(false);
        }
    }

    function setRotationToNode(_photoSphereNode) {
        var camEnt = cameraController.getCameraEntity();

        var currCamAngle = 0.0;

        if (allowResetCameraDir)    {
            var forward = camEnt.forward;
            forward.y = 0.0;
            var up = camEnt.up;
            up.y = 0.0;
            var findAngDir = forward;
            if (forward.lengthSq() < up.lengthSq())    {
                findAngDir = up;
            }

            findAngDir.normalize();
            var cosAngle = pc.math.clamp(findAngDir.dot(pc.Vec3.FORWARD), -1.0, 1.0);
            var angle = Math.acos(cosAngle) * pc.math.RAD_TO_DEG;

            var cross = (new pc.Vec3()).cross(pc.Vec3.FORWARD,findAngDir);
            if (cross.dot(pc.Vec3.UP) < 0.0)    {
                currCamAngle = angle;
            }
            else {
                currCamAngle = -angle;
            }
        }

        //console.log("Node " + _photoSphereNode.name + ", Cam Angle : " + currCamAngle);

        var yawAngle = _photoSphereNode.view;
        var pitchAngle = 0.0;
        var pitchFound = false;
        if( _photoSphereNode.view.length != undefined)  {
            yawAngle = _photoSphereNode.view[0];
            pitchAngle = _photoSphereNode.view[1];
            if (isNaN(yawAngle))  {
                yawAngle = _photoSphereNode.view.x;
            }

            if (isNaN(pitchAngle))  {
                pitchAngle = _photoSphereNode.view.y;
            }

            if (!isNaN(pitchAngle)) {
                pitchFound = true;
            }
        }

        var sphereRot = new pc.Quat();
        sphereRot.setFromAxisAngle(pc.Vec3.UP, -currCamAngle + yawAngle);

        var markerCount = allMarkers.length;
        for (var i = 0; i < markerCount; i++)   {
            var currMarker = allMarkers[i];
            currMarker.updatePosition(sphereRot);
        }

        sphereRot = new pc.Quat();
        sphereRot.setFromAxisAngle(pc.Vec3.UP, -_photoSphereNode.rotation.y - currCamAngle + yawAngle);
        pannoSphere.setRotation(sphereRot);

        if (pitchFound) {
            var yawPitch = cameraController.getPannoTourStateYawPitch();
            cameraController.setPannoTourStateYawPitch(yawPitch.yaw, -pitchAngle);
        }
    }
}

SmartVizX.PannoProject.prototype.destroy = function()  {
    return this.Project_destroyInternal();
}

SmartVizX.PannoProject.prototype.update = function(_dt)  {
    return this.Project_updateInternal(_dt);
}
