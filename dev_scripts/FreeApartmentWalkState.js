'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.FreeApartmentWalkState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'FreeApartmentWalkState', _application, _inputHandler);

    var apartmentScene = null;
    var enableTouch = false;
    var cameraDataArr;
    var pausedState = false;
    var furnishedUnFurnishedScenes = [null, null];// 0 == furnished, 1 == unfurnished
    var currSceneMode = -1;
    var debugPathFollower = null;
    var debugFollowerNode = null;
    var gotoStateAfterFadeData;
    var balconyScene;

    var scope = this;

    scope.FreeApartmentWalkState_destroyInternal = function()    {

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
        if (!enableTouch)
            return;

        var cngStateData = {scene:apartmentScene, currFurnitureSceneMode:currSceneMode};
        if (scope.canChangeState('WalkthroughState', cngStateData))   {
            scope.getViVizUI().fadeToBlack();
            gotoStateAfterFadeData = {state:'WalkthroughState', hideOtherApartments:true, data:cngStateData};
        }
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

    function onStartTour(_data) {
        if (!enableTouch)
            return;

        var cngStateData = {scene:apartmentScene, currFurnitureSceneMode:currSceneMode};
        if (scope.canChangeState('WalkthroughState', cngStateData))   {
            scope.getViVizUI().fadeToBlack();
            gotoStateAfterFadeData = {state:'WalkthroughState', hideOtherApartments:true, data:cngStateData};
        }
    }

    function onTargetReached(_data) {
        enableTouch = true;
    }

    scope.FreeApartmentWalkState_enterStateInternal = function(_startData) {

        addRemoveEventHandlers(true);
        pausedState = false;
        enableTouch = true;

        var camController = scope.getApplication().getViViZCameraController();
        apartmentScene = _startData.scene;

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

        var charController = scope.getCharacterController();
        charController.entity.enabled = true;
        var groundPos = SmartVizX.Utils.getGroundPosition(scope.getApplication(), _startData['characterPos']);
        var heightVec = pc.Vec3.UP.clone();
        heightVec.scale(charController.height * 0.5);
        groundPos.add(heightVec);

        charController.teleport(groundPos);
        charController.setHeadRotation(_startData['characterRot']);
        camController.attachToEntity(charController.getHeadEntity());

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.FreeApartmentWalkStateUI);
    }

    scope.FreeApartmentWalkState_exitStateInternal = function() {
        addRemoveEventHandlers(false);
    }

    scope.FreeApartmentWalkState_pauseStateInternal = function() {
        addRemoveEventHandlers(false);
        pausedState = true;
    }

    scope.FreeApartmentWalkState_resumeStateInternal = function()    {
        addRemoveEventHandlers(true);
        pausedState = false;
    }

    scope.FreeApartmentWalkState_updateInternal = function(_dt)  {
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
            scope.getViVizUI().addOnEvent('onFadedToBlack', onFadedToBlack);
            scope.getViVizUI().addOnEvent('onStartTour', onStartTour);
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
            scope.getViVizUI().removeOnEvent(onFadedToBlack);
            scope.getViVizUI().removeOnEvent(onStartTour);
        }
    }
}

SmartVizX.FreeApartmentWalkState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.FreeApartmentWalkState.prototype.constructor = SmartVizX.FreeApartmentWalkState;

SmartVizX.FreeApartmentWalkState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.FreeApartmentWalkState_destroyInternal();
}

SmartVizX.FreeApartmentWalkState.prototype.enterState = function(_startData)    {
    this.FreeApartmentWalkState_enterStateInternal(_startData);
}

SmartVizX.FreeApartmentWalkState.prototype.exitState = function()  {
    this.FreeApartmentWalkState_exitStateInternal();
}

SmartVizX.FreeApartmentWalkState.prototype.pauseState = function()    {
    this.FreeApartmentWalkState_pauseStateInternal();
}

SmartVizX.FreeApartmentWalkState.prototype.resumeState = function(_isLoop)  {
    this.FreeApartmentWalkState_resumeStateInternal(_isLoop);
}

SmartVizX.FreeApartmentWalkState.prototype.update = function(_dt)  {
    this.FreeApartmentWalkState_updateInternal(_dt);
}
