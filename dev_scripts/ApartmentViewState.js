'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.ApartmentViewState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'ApartmentViewState', _application, _inputHandler);

    var apartmentScene = null;
    var enableTouch = false;
    var currCameraIndex = -1;
    var cameraDataArr;
    var pausedState = false;
    var allPaths;
    var furnishedUnFurnishedScenes = [null, null];// 0 == furnished, 1 == unfurnished
    var currSceneMode = -1;
    var debugPathFollower = null;
    var debugFollowerNode = null;
    var gotoStateAfterFadeData;
    var pausedCamPos;
    var pausedCamRot;

    var scope = this;

    scope.ApartmentViewState_destroyInternal = function()    {
        currCameraIndex = -1;
        cameraDataArr = undefined;
        allPaths = undefined;
        furnishedUnFurnishedScenes = [null, null];// 0 == furnished, 1 == unfurnished
        currSceneMode = -1;
        if (debugPathFollower)  {
            debugPathFollower.destroy();
        }

        gotoStateAfterFadeData = undefined;
    }

    function onToggleFurniture(_data)  {
        var newMode = currSceneMode + 1;
        newMode = newMode % (furnishedUnFurnishedScenes.length);
        enableSceneMode({mode:newMode});
    }

    function enableSceneMode(_data)  {
        var newMode = _data.mode;
        if (currSceneMode != newMode && newMode <= 1 && newMode >= 0) {
            if (setVisibleToMode(newMode, true))    {
                setVisibleToMode(1 - newMode, false);
                currSceneMode = newMode;
                return true;
            }
        }

        return false;
    }

    function setVisibleToMode(_mode, _visible) {
        var newModeScenes = furnishedUnFurnishedScenes[_mode];
        if (newModeScenes && newModeScenes.length > 0)  {
            var count = newModeScenes.length;
            var enabled = false;
            for (var i = 0; i < count; i++) {
                if (newModeScenes[i]) {
                    newModeScenes[i].entity.enabled = _visible;
                    enabled = true;
                }
            }
            return enabled;
        }

        return false;
    }

    function onStartTour(_data) {
        if (!enableTouch)
            return;

        var cngStateData = {scene:apartmentScene, currFurnitureSceneMode:currSceneMode};
        if (scope.canChangeState('WalkthroughState', cngStateData))   {
            scope.getViVizUI().fadeToBlack();
            gotoStateAfterFadeData = {state:'WalkthroughState', hideOtherApartments:true, data:cngStateData};
        }
    }

    function onFadedToBlack(data) {
        if (gotoStateAfterFadeData && scope.canChangeState(gotoStateAfterFadeData.state, gotoStateAfterFadeData.data))   {
            /*if (floorScene && gotoStateAfterFadeData.hideOtherApartments) {
                var allApartmentScenes = SmartVizX.Utils.getImmediateChildScenesOfType(floorScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_Apartment);
                if (allApartmentScenes)  {
                    var apartmentCount = allApartmentScenes.length;
                    for (var i = 0; i < apartmentCount; i++)    {
                        if (allApartmentScenes[i] != apartmentScene)    {
                            allApartmentScenes[i].setPhysicsEnabled(false, true);
                            allApartmentScenes[i].setVisible(false);
                        }
                    }
                }
            }*/

            scope.pushState(gotoStateAfterFadeData.state, gotoStateAfterFadeData.data);
        }
    }

    function onTouchUp(_data)  {

    }

    function onPointerMove(_data)   {

    }

    function onBack(_data)  {
        if (pausedState || !enableTouch)    {
            return;
        }

        scope.popState();
    }

    function onNext(_data)  {
        if (pausedState || !enableTouch)    {
            return;
        }

        //(camController, cameraDataArr, currCameraIndex, nextOrPrv)
        var camController = scope.getApplication().getViViZCameraController();
        var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, true);
        if (result.result)   {
            enableTouch = false;
            currCameraIndex = result.newCameraIndex
        }
    }

    function onPrevious(_data)  {
        if (pausedState || !enableTouch)    {
            return;
        }

        var camController = scope.getApplication().getViViZCameraController();
        var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, false);
        if (result.result)   {
            enableTouch = false;
            currCameraIndex = result.newCameraIndex
        }
    }

    function onGoHome(_data)    {

    }

    function onTargetReached(_data) {
        enableTouch = true;
    }

    scope.ApartmentViewState_enterStateInternal = function(_startData) {

        addRemoveEventHandlers(true);
        pausedState = false;

        var camController = scope.getApplication().getViViZCameraController();

        apartmentScene = _startData.scene;
        apartmentScene.setPhysicsEnabled(true);
        apartmentScene.entity.script['SmartVizX.SceneNode'].setPhysicsEnabled(false);

        enableTouch = false;

        currCameraIndex = -1;
        cameraDataArr = SmartVizX.Utils.getSceneNodeFromSceneData(apartmentScene, 'Cameras/Camera');
        if (cameraDataArr && cameraDataArr.length > 0)  {
            var camController = scope.getApplication().getViViZCameraController();
            var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, true);
            if (result.result)   {
                enableTouch = false;
                currCameraIndex = result.newCameraIndex
            }
        }


        allPaths = SmartVizX.Utils.getAllPathsDatasForScene(apartmentScene, 0.25);

        if (allPaths == null || allPaths == undefined)
            allPaths = [];

        var walkPath = SmartVizX.Utils.getWalkthroughPathForScene(apartmentScene, 0.25);
        if (walkPath)   {
            allPaths.push(walkPath);
        }
        SmartVizX.Utils.setAllPathDebugVisible(allPaths, true);

        furnishedUnFurnishedScenes[0] = SmartVizX.Utils.getImmediateChildScenesOfType(apartmentScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_FurnishedInnerShell);
        furnishedUnFurnishedScenes[1] = SmartVizX.Utils.getImmediateChildScenesOfType(apartmentScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_UnFurnishedInnerShell);

        var furnitures = SmartVizX.Utils.getImmediateChildScenesOfType(apartmentScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_Furniture);
        furnishedUnFurnishedScenes[0] = furnishedUnFurnishedScenes[0].concat(furnitures);

        enableSceneMode({mode:0});

        if (allPaths && allPaths.length > 0 && SmartVizX.Settings.showDebugPath)    {
            if (debugPathFollower == null || debugPathFollower == undefined)  {
                debugPathFollower = new SmartVizX.PathFollower(0.25);
                debugPathFollower.setEnabled(true);
            }

            if (debugFollowerNode == null) {
                debugFollowerNode = new pc.Entity();
                scope.getPCApp().root.addChild(debugFollowerNode);
                debugFollowerNode.enabled = true;
            }

            debugFollowerNode.setPosition(allPaths[0].getNode(0).getPosition());
            debugPathFollower.startFollowing(allPaths[0], {followNode:debugFollowerNode, setToInitialPosOrt:true, reverse:false});
            debugPathFollower.setDebugFollowerVisible(true);
        }

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.ApartmentViewStateUI);
    }

    scope.ApartmentViewState_exitStateInternal = function() {
        gotoStateAfterFadeData = undefined;

        apartmentScene.setPhysicsEnabled(false);
        apartmentScene.entity.script['SmartVizX.Scene'].setPhysicsEnabled(false);
        addRemoveEventHandlers(false);
        if (debugPathFollower)  {
            debugPathFollower.setDebugFollowerVisible(false);
        }
        SmartVizX.Utils.destroyAllPaths(allPaths);

        currCameraIndex = -1;
        cameraDataArr = undefined;
        furnishedUnFurnishedScenes = [null, null];// 0 == furnished, 1 == unfurnished
        currSceneMode = -1;
    }

    scope.ApartmentViewState_pauseStateInternal = function() {
        addRemoveEventHandlers(false);
        pausedState = true;

        var camController = scope.getApplication().getViViZCameraController();
        pausedCamPos = camController.getPosition().clone();
        pausedCamRot = camController.getRotation().clone();
    }

    scope.ApartmentViewState_resumeStateInternal = function()    {
        addRemoveEventHandlers(true);
        pausedState = false;
        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.ApartmentViewStateUI);
        var camController = scope.getApplication().getViViZCameraController();
        camController.setPositionOrientation(pausedCamPos, pausedCamRot);
    }

    scope.ApartmentViewState_updateInternal = function(_dt)  {
        if (allPaths)   {
            var count = allPaths.length;
            for (var i = 0; i < count; i++) {
                allPaths[i].update(_dt);
            }
        }

        if (debugPathFollower)   {
            debugPathFollower.update(_dt);
        }
    }

    function addRemoveEventHandlers(_add)   {
        if(_add)    {
            scope.getInputHandler().addOnEvent('onTouchUp', onTouchUp);
            scope.getInputHandler().addOnEvent('onPointerMove', onPointerMove);
            scope.getInputHandler().addOnEvent('onBack', onBack);
            scope.getInputHandler().addOnEvent('onNext', onNext);
            scope.getInputHandler().addOnEvent('onPrevious', onPrevious);
            scope.getInputHandler().addOnEvent('onGoHome', onGoHome);
            var camController = scope.getApplication().getViViZCameraController();
            if (camController)  {
                camController.addOnEvent('onTargetReached', onTargetReached);
                camController.addOnEvent('onTargetAlmostReached', onTargetReached);
            }

            scope.getViVizUI().addOnEvent('onBack', onBack);
            scope.getViVizUI().addOnEvent('onCameraTurnRight', onNext);
            scope.getViVizUI().addOnEvent('onCameraTurnLeft', onPrevious);
            scope.getViVizUI().addOnEvent('onGoHome', onGoHome);
            scope.getViVizUI().addOnEvent('onToggleFurniture', onToggleFurniture);
            scope.getViVizUI().addOnEvent('onStartTour', onStartTour);
            scope.getViVizUI().addOnEvent('onFadedToBlack', onFadedToBlack);
        }
        else {
            scope.getInputHandler().removeOnEvent(onTouchUp);
            scope.getInputHandler().removeOnEvent(onPointerMove);
            scope.getInputHandler().removeOnEvent(onNext);
            scope.getInputHandler().removeOnEvent(onPrevious);
            scope.getInputHandler().removeOnEvent(onGoHome);
            var camController = scope.getApplication().getViViZCameraController();
            if (camController)  {
                camController.removeOnEvent(onTargetReached);
                camController.removeOnEvent(onTargetReached);
            }

            scope.getViVizUI().removeOnEvent(onBack);
            scope.getViVizUI().removeOnEvent(onNext);
            scope.getViVizUI().removeOnEvent(onPrevious);
            scope.getViVizUI().removeOnEvent(onGoHome);
            scope.getViVizUI().removeOnEvent(onToggleFurniture);
            scope.getViVizUI().removeOnEvent(onStartTour);
            scope.getViVizUI().removeOnEvent(onFadedToBlack);
        }

    }
}

SmartVizX.ApartmentViewState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.ApartmentViewState.prototype.constructor = SmartVizX.ApartmentViewState;

SmartVizX.ApartmentViewState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.ApartmentViewState_destroyInternal();
}

SmartVizX.ApartmentViewState.prototype.enterState = function(_startData)    {
    this.ApartmentViewState_enterStateInternal(_startData);
}

SmartVizX.ApartmentViewState.prototype.exitState = function()  {
    this.ApartmentViewState_exitStateInternal();
}

SmartVizX.ApartmentViewState.prototype.pauseState = function()    {
    this.ApartmentViewState_pauseStateInternal();
}

SmartVizX.ApartmentViewState.prototype.resumeState = function(_isLoop)  {
    this.ApartmentViewState_resumeStateInternal(_isLoop);
}

SmartVizX.ApartmentViewState.prototype.update = function(_dt)  {
    this.ApartmentViewState_updateInternal(_dt);
}
