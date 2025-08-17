'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.WalkthroughState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'WalkthroughState', _application, _inputHandler);

    var apartmentScene = null;
    var enableTouch = false;
    var cameraDataArr;
    var pausedState = false;
    var walkthroughPath;
    var furnishedUnFurnishedScenes = [null, null];// 0 == furnished, 1 == unfurnished
    var currSceneMode = -1;
    var gotoStateAfterFadeData;
    var balconyScene;
    var pathFollowerSnapshot;
    var popStateAfterFadeToBlack = false;
    var originalOutsideVisibility = null;

    var scope = this;

    scope.WalkthroughState_destroyInternal = function()    {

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

    function onFadedToBlack(data) {
        /*if (scope.canChangeState(gotoStateAfterFadeData.state, gotoStateAfterFadeData.data))   {
            if (floorScene && gotoStateAfterFadeData.hideOtherApartments) {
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
            }

            scope.changeState(gotoStateAfterFadeData.state, gotoStateAfterFadeData.data);
        }*/

        if (popStateAfterFadeToBlack)   {
            scope.popState();
        }
        popStateAfterFadeToBlack = false;
    }

    function onMove(data)   {
        var camController = scope.getApplication().getViViZCameraController();
        var scnData = {scene:apartmentScene, currFurnitureSceneMode:currSceneMode, characterPos: camController.getPosition(), characterRot: camController.getRotation()};

        if (scope.canChangeState('FreeApartmentWalkState', scnData)) {
            scope.pushState('FreeApartmentWalkState', scnData);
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

        scope.getViVizUI().fadeToBlack();
        popStateAfterFadeToBlack = true;
    }

    function onNext(_data)  {
        if (pausedState)    {
            return;
        }

        if (!enableTouch)
            return;
    }

    function onPrevious(_data)  {
        if (pausedState)    {
            return;
        }

        if (!enableTouch)
            return;
    }

    function onGoHome(_data)    {

    }

    function onTargetReached(_data) {
        enableTouch = true;
    }

    scope.WalkthroughState_enterStateInternal = function(_startData) {

        addRemoveEventHandlers(true);
        pausedState = false;
        enableTouch = true;

        var camController = scope.getApplication().getViViZCameraController();
        apartmentScene = _startData.scene;

        walkthroughPath = SmartVizX.Utils.getWalkthroughPathForScene(apartmentScene, 0.25);
        walkthroughPath.setDebugPathVisible(true);

        camController.followPath(walkthroughPath, {setToInitialPosOrt:true});

        var allBalconyScene = SmartVizX.Utils.getImmediateChildScenesOfType(apartmentScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_Balcony);
        if (allBalconyScene && allBalconyScene.length > 0)  {
            balconyScene = allBalconyScene[0];
        }

        furnishedUnFurnishedScenes[0] = SmartVizX.Utils.getImmediateChildScenesOfType(apartmentScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_FurnishedInnerShell);
        furnishedUnFurnishedScenes[1] = SmartVizX.Utils.getImmediateChildScenesOfType(apartmentScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_UnFurnishedInnerShell);

        var furnitures = SmartVizX.Utils.getImmediateChildScenesOfType(apartmentScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_Furniture);
        furnishedUnFurnishedScenes[0] = furnishedUnFurnishedScenes[0].concat(furnitures);


        if (_startData['currFurnitureSceneMode']) {
            enableSceneMode({mode:_startData['currFurnitureSceneMode']});
        }
        else {
            enableSceneMode({mode:0});
        }

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.WalkthroughStateUI);
        originalOutsideVisibility = SmartVizX.Utils.hideEvetythingApartFromThis(scope.getApplication(), apartmentScene);
    }

    scope.WalkthroughState_exitStateInternal = function() {
        addRemoveEventHandlers(false);
        walkthroughPath.destroy();
        walkthroughPath = undefined;

        if (originalOutsideVisibility && originalOutsideVisibility.length > 0)    {
            var count = originalOutsideVisibility.length;
            for (var i = 0 ; i < count; i ++)   {
                originalOutsideVisibility[i].scene.entity.enabled = originalOutsideVisibility[i].visible;
            }
        }

        originalOutsideVisibility = undefined;
    }

    scope.WalkthroughState_pauseStateInternal = function() {
        var camController = scope.getApplication().getViViZCameraController();
        pathFollowerSnapshot = camController.getFollowPathSnapshot();
        addRemoveEventHandlers(false);
        pausedState = true;
    }

    scope.WalkthroughState_resumeStateInternal = function()    {
        addRemoveEventHandlers(true);
        var camController = scope.getApplication().getViViZCameraController();
        camController.followPath(walkthroughPath, {snapshot:pathFollowerSnapshot});

        pausedState = false;
    }

    scope.WalkthroughState_updateInternal = function(_dt)  {
        if (walkthroughPath)   {
            walkthroughPath.update(_dt);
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
            scope.getInputHandler().addOnEvent('onMoveForward', onMove);
            scope.getInputHandler().addOnEvent('onMoveBackward', onMove);
            scope.getInputHandler().addOnEvent('onMoveLeft', onMove);
            scope.getInputHandler().addOnEvent('onMoveRight', onMove);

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
            scope.getViVizUI().addOnEvent('onFadedToBlack', onFadedToBlack);
        }
        else {
            scope.getInputHandler().removeOnEvent(onTouchUp);
            scope.getInputHandler().removeOnEvent(onPointerMove);
            scope.getInputHandler().removeOnEvent(onNext);
            scope.getInputHandler().removeOnEvent(onPrevious);
            scope.getInputHandler().removeOnEvent(onGoHome);
            scope.getInputHandler().removeOnEvent(onMove);
            scope.getInputHandler().removeOnEvent(onMove);
            scope.getInputHandler().removeOnEvent(onMove);
            scope.getInputHandler().removeOnEvent(onMove);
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
            scope.getViVizUI().removeOnEvent(onFadedToBlack);
        }

    }
}

SmartVizX.WalkthroughState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.WalkthroughState.prototype.constructor = SmartVizX.WalkthroughState;

SmartVizX.WalkthroughState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.WalkthroughState_destroyInternal();
}

SmartVizX.WalkthroughState.prototype.enterState = function(_startData)    {
    this.WalkthroughState_enterStateInternal(_startData);
}

SmartVizX.WalkthroughState.prototype.exitState = function()  {
    this.WalkthroughState_exitStateInternal();
}

SmartVizX.WalkthroughState.prototype.pauseState = function()    {
    this.WalkthroughState_pauseStateInternal();
}

SmartVizX.WalkthroughState.prototype.resumeState = function(_isLoop)  {
    this.WalkthroughState_resumeStateInternal(_isLoop);
}

SmartVizX.WalkthroughState.prototype.update = function(_dt)  {
    this.WalkthroughState_updateInternal(_dt);
}
