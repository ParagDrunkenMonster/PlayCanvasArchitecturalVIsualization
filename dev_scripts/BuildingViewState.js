'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.BuildingViewState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'BuildingViewState', _application, _inputHandler);

    var buildingScene = null;
    var enableTouch = false;
    var allFloorScenes = [];
    var currCameraIndex = -1;
    var cameraDataArr;
    var pausedState = false;
    var waitingToLoadStateData;

    var scope = this;

    scope.BuildingViewState_destroyInternal = function()    {

    }

    function changeToFloorViewState(_chngSceneData)   {
        var count = allFloorScenes.length;
        var sceneIndex = allFloorScenes.indexOf(_chngSceneData.scene);
        for (var i = 0; i < count; i++) {
            var selection = SmartVizX.Utils.getImmediateChildScenesOfType(allFloorScenes[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_FloorSelection);
            if (selection && selection.length > 0)  {
                selection[0].entity.enabled = false;
            }
            if (i > sceneIndex) {
                allFloorScenes[i].entity.enabled = false;
            }
        }

        _chngSceneData.scene.setPhysicsEnabled(false);

        var allFloors = buildingScene.getAllChildScenes();
        if (allFloors)   {
            var count = allFloors.length;
            for (var i = 0; i < count; i++) {
                if (allFloors[i] != _chngSceneData.scene)   {
                    allFloors[i].setPhysicsEnabled(false);
                }
            }
        }

        //scope.getProject().prioritizeLoading(_currScene);

        scope.pushState('FloorViewState', _chngSceneData);
        waitingToLoadStateData = null;
    }

    function changeToPannoTourSelectionState(_chngSceneData)   {
        var count = allFloorScenes.length;
        var sceneIndex = allFloorScenes.indexOf(_chngSceneData.scene);
        for (var i = 0; i < count; i++) {
            var selection = SmartVizX.Utils.getImmediateChildScenesOfType(allFloorScenes[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_FloorSelection);
            if (selection && selection.length > 0)  {
                selection[0].entity.enabled = false;
            }
        }

        _chngSceneData.scene.setPhysicsEnabled(false);

        var allFloors = buildingScene.getAllChildScenes();
        if (allFloors)   {
            var count = allFloors.length;
            for (var i = 0; i < count; i++) {
                allFloors[i].setPhysicsEnabled(false);
            }
        }
        //scope.getProject().prioritizeLoading(_currScene);
        scope.pushState('PannoTourSelectionState', _chngSceneData);
        waitingToLoadStateData = null;
    }

    function onTouchUp(_data)  {
        if (!enableTouch || buildingScene == null || buildingScene == undefined)
            return;

        var selectedData = {};
        if (SmartVizX.Utils.selectScene(scope.getApplication(), _data, selectedData))  {
            var selectedScene = selectedData['scene'];
            if (selectedScene && SmartVizX.Utils.isSceneType(selectedScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_Floor))  {

                for (var i = 0; i < SmartVizX.ApplicationSceneData.SceneTypes.ST_Count; i++)   {
                    scope.getProject().loadAllScenesType(selectedScene, i);
                }

                var sceneTypesToCheck = [SmartVizX.ApplicationSceneData.SceneTypes.ST_Apartment, SmartVizX.ApplicationSceneData.SceneTypes.ST_ApartmentSelection
                                , SmartVizX.ApplicationSceneData.SceneTypes.ST_FurnishedInnerShell, SmartVizX.ApplicationSceneData.SceneTypes.ST_UnFurnishedInnerShell
                            /*, SmartVizX.ApplicationSceneData.SceneTypes.ST_Furniture*/];

                var allTypesLoaded = true;
                for (var i = 0; i < sceneTypesToCheck.length; i++) {
                    if (SmartVizX.Utils.isChildSceneTypeLoaded(selectedScene, sceneTypesToCheck[i]) === false)   {
                        allTypesLoaded = false;
                        break;
                    }
                }

                var pannoTourSelection = SmartVizX.Utils.getImmediateChildScenesOfType(selectedScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_PannoTourSelection);
                if (pannoTourSelection != null && pannoTourSelection.length > 0) {
                    var chngSceneData = {scene:pannoTourSelection[0]};
                    if (scope.canChangeState('PannoTourSelectionState', chngSceneData))  {
                        if (allTypesLoaded)  {
                            changeToPannoTourSelectionState(chngSceneData);
                        }
                        else {
                            sceneTypesToCheck.push(SmartVizX.ApplicationSceneData.SceneTypes.ST_PannoTourSelection);
                            sceneTypesToCheck.push(SmartVizX.ApplicationSceneData.SceneTypes.ST_PannoTour);
                            scope.getViVizUI().setLoadingVisible(true);
                            //scope.getProject().prioritizeLoading(selectedScene, [SmartVizX.ApplicationSceneData.SceneTypes.ST_Furniture]);
                            waitingToLoadStateData = {loadingCheckSceneData:chngSceneData, sceneTypes:sceneTypesToCheck, changeStateFun:changeToPannoTourSelectionState};
                        }
                    }
                }
                else {
                    var chngSceneData = {scene:selectedScene};
                    if (scope.canChangeState('FloorViewState', chngSceneData))  {
                        if (allTypesLoaded)  {
                            changeToFloorViewState(chngSceneData);
                        }
                        else {
                            scope.getViVizUI().setLoadingVisible(true);
                            //scope.getProject().prioritizeLoading(selectedScene, [SmartVizX.ApplicationSceneData.SceneTypes.ST_Furniture]);
                            waitingToLoadStateData = {loadingCheckSceneData:chngSceneData, sceneTypes:sceneTypesToCheck, changeStateFun:changeToFloorViewState};
                        }
                    }
                }
            }
        }
    }

    function onStopLoading(_data)    {
        waitingToLoadStateData = null;
    }

    function onPointerMove(_data)   {
        if (!enableTouch || buildingScene == null || buildingScene == undefined)
            return;

        var selectedData = {};
        if (SmartVizX.Utils.selectScene(scope.getApplication(), _data, selectedData))  {
            var selectedScene = selectedData['scene'];
            if (selectedScene)  {
                var sceneIndex = allFloorScenes.indexOf(selectedScene);
                if (sceneIndex >= 0)    {
                    var count = allFloorScenes.length;
                    for (var i = 0; i < count; i++) {
                        if (i == sceneIndex)    {
                            var selection = SmartVizX.Utils.getImmediateChildScenesOfType(allFloorScenes[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_FloorSelection);
                            if (selection && selection.length > 0)  {
                                selection[0].entity.enabled = true;
                            }

                        }
                        else {
                            var selection = SmartVizX.Utils.getImmediateChildScenesOfType(allFloorScenes[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_FloorSelection);
                            if (selection && selection.length > 0)  {
                                selection[0].entity.enabled = false;
                            }
                        }
                    }

                    //scope.getViVizUI().setInfoText(selectedScene.getDisplayText());
                }
            }
        }
        else {
            var count = allFloorScenes.length;
            for (var i = 0; i < count; i++) {
                var selection = SmartVizX.Utils.getImmediateChildScenesOfType(allFloorScenes[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_FloorSelection);
                if (selection && selection.length > 0)  {
                    selection[0].entity.enabled = false;
                }
            }
        }
    }

    function onBack(_data)  {
        if (!enableTouch)    {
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

    scope.BuildingViewState_enterStateInternal = function(_startData) {
        addRemoveEventHandlers(true);
        pausedState = false;
        buildingScene = _startData.scene;
        currCameraIndex = -1;
        cameraDataArr = SmartVizX.Utils.getSceneNodeFromSceneData(buildingScene, 'Cameras/Camera');

        enterStateInternal();
    }

    function enterStateInternal()   {
        var camController = scope.getApplication().getViViZCameraController();
        enableTouch = false;
        allFloorScenes = [];

        var allChildScens = buildingScene.getAllChildScenes();
        if (allChildScens)  {
            for (var i = 0; i < allChildScens.length; i++)  {
                if (allChildScens[i])   {
                    allChildScens[i].setPhysicsEnabled(true)
                    if (SmartVizX.Utils.isSceneType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_Floor)
                        || SmartVizX.Utils.isSceneType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_Roof)
                        || SmartVizX.Utils.isSceneType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_NonSelectableFloor))  {
                        allFloorScenes.push(allChildScens[i]);
                        allChildScens[i].entity.enabled = true;
                        var selection = SmartVizX.Utils.getImmediateChildScenesOfType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_FloorSelection);
                        if (selection && selection.length > 0)  {
                            selection[0].entity.enabled = false;
                        }

                        var apartment = SmartVizX.Utils.getImmediateChildScenesOfType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_Apartment);
                        if (apartment && apartment.length > 0)  {
                            var apCount = apartment.length;
                            for (var a = 0; a < apCount; a++)   {
                                apartment[a].entity.enabled = false;
                            }
                        }
                    }
                }
            }
        }

        if (cameraDataArr && cameraDataArr.length > 0)  {
            var camController = scope.getApplication().getViViZCameraController();
            var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, true);
            if (result.result)   {
                enableTouch = false;
                currCameraIndex = result.newCameraIndex
            }
        }

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.BuildingViewStateUI);
    }

    scope.BuildingViewState_exitStateInternal = function() {
        addRemoveEventHandlers(false);

        var allChildScens = buildingScene.getAllChildScenes();
        if (allChildScens)  {
            for (var i = 0; i < allChildScens.length; i++)  {
                if (allChildScens[i])   {
                    allChildScens[i].setPhysicsEnabled(false)
                    if (SmartVizX.Utils.isSceneType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_Floor)
                        || SmartVizX.Utils.isSceneType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_Roof)
                        || SmartVizX.Utils.isSceneType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_NonSelectableFloor))  {

                        var apartment = SmartVizX.Utils.getImmediateChildScenesOfType(allChildScens[i], SmartVizX.ApplicationSceneData.SceneTypes.ST_Apartment);
                        if (apartment && apartment.length > 0)  {
                            var apCount = apartment.length;
                            for (var a = 0; a < apCount; a++)   {
                                apartment[a].entity.enabled = false;
                            }
                        }
                    }
                }
            }
        }
    }

    scope.BuildingViewState_pauseStateInternal = function() {
        addRemoveEventHandlers(false);
        pausedState = true;
    }

    scope.BuildingViewState_resumeStateInternal = function()    {
        addRemoveEventHandlers(true);
        enterStateInternal();
        pausedState = false;
    }

    scope.BuildingViewState_updateInternal = function(_dt)  {
        if (waitingToLoadStateData != null || waitingToLoadStateData != undefined)  {
            var allScenesLoaded = true;
            var loadingCheckScene = waitingToLoadStateData['loadingCheckSceneData'].scene;
            if (loadingCheckScene)  {
                var scnTypes = waitingToLoadStateData['sceneTypes'];
                if (scnTypes)   {
                    var count = scnTypes.length;
                    for (var i = 0; i < count; i++) {
                        if (SmartVizX.Utils.isChildSceneTypeLoaded(loadingCheckScene, scnTypes[i]) == false)  {
                            allScenesLoaded = false;
                            break;
                        }
                    }
                }
                if (allScenesLoaded)  {
                    scope.getViVizUI().setLoadingVisible(false);

                    if (waitingToLoadStateData['changeStateFun'])   {
                        (waitingToLoadStateData['changeStateFun'])(waitingToLoadStateData['loadingCheckSceneData']);
                    }
                    waitingToLoadStateData = null;
                }
            }
        }
    }

    function addRemoveEventHandlers(_add)   {
        var camController = scope.getApplication().getViViZCameraController();
        if(_add)    {
            scope.getInputHandler().addOnEvent('onTouchUp', onTouchUp);
            scope.getInputHandler().addOnEvent('onPointerMove', onPointerMove);
            scope.getInputHandler().addOnEvent('onBack', onBack);
            scope.getInputHandler().addOnEvent('onNext', onNext);
            scope.getInputHandler().addOnEvent('onPrevious', onPrevious);
            scope.getInputHandler().addOnEvent('onGoHome', onGoHome);
            if (camController)  {
                camController.addOnEvent('onTargetReached', onTargetReached);
                camController.addOnEvent('onTargetAlmostReached', onTargetReached);
            }

            scope.getViVizUI().addOnEvent('onBack', onBack);
            scope.getViVizUI().addOnEvent('onNext', onNext);
            scope.getViVizUI().addOnEvent('onPrevious', onPrevious);
            scope.getViVizUI().addOnEvent('onGoHome', onGoHome);
            scope.getViVizUI().addOnEvent('onStopLoading', onStopLoading);
        }
        else {
            scope.getInputHandler().removeOnEvent(onTouchUp);
            scope.getInputHandler().removeOnEvent(onPointerMove);
            scope.getInputHandler().removeOnEvent(onBack);
            scope.getInputHandler().removeOnEvent(onNext);
            scope.getInputHandler().removeOnEvent(onPrevious);
            scope.getInputHandler().removeOnEvent(onGoHome);
            if (camController)  {
                camController.removeOnEvent(onTargetReached);
                camController.removeOnEvent(onTargetReached);
            }

            scope.getViVizUI().removeOnEvent(onBack);
            scope.getViVizUI().removeOnEvent(onNext);
            scope.getViVizUI().removeOnEvent(onPrevious);
            scope.getViVizUI().removeOnEvent(onGoHome);
            scope.getViVizUI().removeOnEvent(onStopLoading);
        }
    }
}

SmartVizX.BuildingViewState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.BuildingViewState.prototype.constructor = SmartVizX.BuildingViewState;

SmartVizX.BuildingViewState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.BuildingViewState_destroyInternal();
}

SmartVizX.BuildingViewState.prototype.enterState = function(_startData)    {
    this.BuildingViewState_enterStateInternal(_startData);
}

SmartVizX.BuildingViewState.prototype.exitState = function()  {
    this.BuildingViewState_exitStateInternal();
}

SmartVizX.BuildingViewState.prototype.pauseState = function()    {
    this.BuildingViewState_pauseStateInternal();
}

SmartVizX.BuildingViewState.prototype.resumeState = function(_isLoop)  {
    this.BuildingViewState_resumeStateInternal(_isLoop);
}

SmartVizX.BuildingViewState.prototype.update = function(_dt)  {
    this.BuildingViewState_updateInternal(_dt);
}
