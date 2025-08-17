'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.FloorViewState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'FloorViewState', _application, _inputHandler);

    var floorScene = null;
    var allApartmentScenes = null;
    var enableTouch = false;
    var currCameraIndex = -1;
    var cameraDataArr;
    var pausedState = false;
    var sceneSelection;
    var scope = this;

    scope.FloorViewState_destroyInternal = function()    {

    }

    function onTouchUp(_data)  {
        if (!enableTouch || floorScene == null || floorScene == undefined)
            return;

        var selectedData = {};
        var selectedScene = undefined;
        if (SmartVizX.Utils.selectScene(scope.getApplication(), _data, selectedData))  {
            selectedScene = selectedData['scene'];
            var chngSceneData = {scene:selectedScene, parentScene:floorScene};
            if (selectedScene && SmartVizX.Utils.isSceneType(selectedScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_Apartment) && scope.canChangeState('ApartmentViewState', chngSceneData))  {
                var apartmentCount = allApartmentScenes.length;
                for (var i = 0; i < apartmentCount; i++)    {
                    allApartmentScenes[i].setPhysicsEnabled(false);
                    if (sceneSelection[i])
                        sceneSelection[i].entity.enabled = false;
                }

                //scope.getProject().prioritizeLoading(selectedScene);
                scope.pushState('ApartmentViewState', chngSceneData);
            }
        }
    }

    function onPointerMove(_data)   {
        if (!enableTouch || floorScene == null || floorScene == undefined)
            return;

        var selectedData = {};
        var selectedScene = undefined;
        if (SmartVizX.Utils.selectScene(scope.getApplication(), _data, selectedData))  {
            selectedScene = selectedData['scene'];
            if (selectedScene)  {
                //console.log('Selected Scene : ' + selectedScene.getSceneName());
                var sceneIndex = allApartmentScenes.indexOf(selectedScene);
                if (sceneIndex >= 0)    {
                    if (sceneSelection[sceneIndex]) {
                        sceneSelection[sceneIndex].entity.enabled = true;
                    }
                    scope.getViVizUI().setInfoText(selectedScene.getDisplayText());
                }
            }
        }

        var count = sceneSelection.length;
        for (var i = 0; i < count; i++) {
            if (allApartmentScenes[i] != selectedScene) {
                if (sceneSelection[i])
                    sceneSelection[i].entity.enabled = false;
            }
        }
    }

    function onBack(_data)  {
        if (pausedState || !enableTouch)    {
            return;
        }

        scope.popState();
    }

    function onNext(_data)  {
        if (pausedState)    {
            return;
        }

        if (!enableTouch)
            return;

        //(camController, cameraDataArr, currCameraIndex, nextOrPrv)
        var camController = scope.getApplication().getViViZCameraController();
        var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, true);
        if (result.result)   {
            enableTouch = false;
            currCameraIndex = result.newCameraIndex
        }
    }

    function onPrevious(_data)  {
        if (pausedState)    {
            return;
        }

        if (!enableTouch)
            return;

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

    scope.FloorViewState_enterStateInternal = function(_startData) {
        addRemoveEventHandlers(true);
        floorScene = _startData.scene;

        enterStateInternal();
    }

    function enterStateInternal()   {
        enableTouch = false;
        pausedState = false;
        var camController = scope.getApplication().getViViZCameraController();
        currCameraIndex = -1;
        cameraDataArr = SmartVizX.Utils.getSceneNodeFromSceneData(floorScene, 'Cameras/Camera');
        if (cameraDataArr && cameraDataArr.length > 0)  {
            var camController = scope.getApplication().getViViZCameraController();
            var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, true);
            if (result.result)   {
                enableTouch = false;
                currCameraIndex = result.newCameraIndex
            }
        }

        // -------
        allApartmentScenes = SmartVizX.Utils.getImmediateChildScenesOfType(floorScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_Apartment);
        sceneSelection = [];

        if (allApartmentScenes)  {
            var apartmentCount = allApartmentScenes.length;
            for (var i = 0; i < apartmentCount; i++)  {
                allApartmentScenes[i].setPhysicsEnabled(true);
                //if (i == 1)
                    allApartmentScenes[i].entity.enabled = true;
                var allSelections = SmartVizX.Utils.getImmediateChildScenesOfType(allApartmentScenes[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_ApartmentSelection);
                if (allSelections && allSelections.length > 0)  {
                    sceneSelection.push(allSelections[0]);
                    allSelections[0].entity.enabled = false;
                }
                else {
                    sceneSelection.push(null);
                }

                SmartVizX.Utils.setMapNodeEnabledFromSceneData(allApartmentScenes[i], false);
            }
        }

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.FloorViewStateUI);
    }

    scope.FloorViewState_exitStateInternal = function() {
        addRemoveEventHandlers(false);
    }

    scope.FloorViewState_pauseStateInternal = function() {
        addRemoveEventHandlers(false);
        pausedState = true;
    }

    scope.FloorViewState_resumeStateInternal = function()    {
        addRemoveEventHandlers(true);
        enterStateInternal();
    }

    scope.FloorViewState_updateInternal = function(_dt)  {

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
        }

    }
}

SmartVizX.FloorViewState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.FloorViewState.prototype.constructor = SmartVizX.FloorViewState;

SmartVizX.FloorViewState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.FloorViewState_destroyInternal();
}

SmartVizX.FloorViewState.prototype.enterState = function(_startData)    {
    this.FloorViewState_enterStateInternal(_startData);
}

SmartVizX.FloorViewState.prototype.exitState = function()  {
    this.FloorViewState_exitStateInternal();
}

SmartVizX.FloorViewState.prototype.pauseState = function()    {
    this.FloorViewState_pauseStateInternal();
}

SmartVizX.FloorViewState.prototype.resumeState = function(_isLoop)  {
    this.FloorViewState_resumeStateInternal(_isLoop);
}

SmartVizX.FloorViewState.prototype.update = function(_dt)  {
    this.FloorViewState_updateInternal(_dt);
}
