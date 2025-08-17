'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.MainViewState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'MainViewState', _application, _inputHandler);

    var mainScene;
    var cameraDataArr;
    var allPaths;
    var currCameraIndex = -1;
    var currNode;
    var enableTouch = false;
    var pausedState = false;
    var firstTime = true;

    var scope = this;
    (function() {

    })();

    scope.MainViewState_destroyInternal = function()    {

    }

    function onAerialView(_data)   {
        if (pausedState)    {
            return;
        }

        if (enableTouch)    {
            scope.pushState('AerialViewState');
        }
    }

    function onGoHome(_data)   {
        if (pausedState)    {
            return;
        }

        currCameraIndex = -1;
        currNode = null;
        if (cameraDataArr && cameraDataArr.length > 0)  {
            var camController = scope.getApplication().getViViZCameraController();
            var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, true, currNode, allPaths);
            if (result.result)   {
                enableTouch = false;
                currNode = result.currNode;
                currCameraIndex = result.newCameraIndex
            }
        }
    }

    function onNext(_data)   {
        if (pausedState)    {
            return;
        }

        if (!enableTouch)
            return;

        //(camController, cameraDataArr, currCameraIndex, nextOrPrv)
        var camController = scope.getApplication().getViViZCameraController();
        var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, true, currNode, allPaths);
        if (result.result)   {
            enableTouch = false;
            currNode = result.currNode;
            currCameraIndex = result.newCameraIndex
        }
    }

    function onPrevious(_data)   {
        if (pausedState)    {
            return;
        }

        if (!enableTouch)
            return;

        var camController = scope.getApplication().getViViZCameraController();
        var result = SmartVizX.Utils.switchView(camController, cameraDataArr, currCameraIndex, false, currNode, allPaths);
        if (result.result)   {
            enableTouch = false;
            currNode = result.currNode;
            currCameraIndex = result.newCameraIndex
        }
    }

    function onTouchUp(_data)   {
        if (pausedState)    {
            return;
        }
    }

    function onTargetReached(_data)  {
        if (pausedState)    {
            return;
        }

        enableTouch = true;
    }

    function onPointerMove(_data) {
        if (pausedState)    {
            return;
        }
    }

    scope.MainViewState_enterStateInternal = function(_startData)  {
        var camController = scope.getApplication().getViViZCameraController();
        addRemoveEventHandlers(true);

        mainScene = scope.getProject().getMainScene();
        cameraDataArr = SmartVizX.Utils.getSceneNodeFromSceneData(mainScene, 'Cameras/Camera');
        allPaths = SmartVizX.Utils.getAllPathsDatasForScene(mainScene);

        if (allPaths == null || allPaths == undefined)
            allPaths = [];

        SmartVizX.Utils.setAllPathDebugVisible(allPaths, true);

        var allTypes = [SmartVizX.ApplicationSceneData.SceneTypes.ST_None, SmartVizX.ApplicationSceneData.SceneTypes.ST_Building,
                        SmartVizX.ApplicationSceneData.SceneTypes.ST_Floor, SmartVizX.ApplicationSceneData.SceneTypes.ST_Roof,
                        SmartVizX.ApplicationSceneData.SceneTypes.ST_NonSelectableFloor, SmartVizX.ApplicationSceneData.SceneTypes.ST_NonSelectableFloor,
                        SmartVizX.ApplicationSceneData.SceneTypes.ST_Others, SmartVizX.ApplicationSceneData.SceneTypes.ST_Balcony,
                        SmartVizX.ApplicationSceneData.SceneTypes.ST_FloorSelection];

        for (var i = 0; i < allTypes.length; i++)   {
            scope.getProject().loadAllScenesType(mainScene, allTypes[i]);
        }

        onGoHome(null);
        setupScene();

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.MainViewStateUI);
    }

    scope.MainViewState_exitStateInternal = function()   {
        addRemoveEventHandlers(false);
    }

    scope.MainViewState_pauseStateInternal = function()  {
        pausedState = true;
        addRemoveEventHandlers(false);
    }

    scope.MainViewState_resumeStateInternal = function(_isLoop)   {
        pausedState = false;
        if (_isLoop)    {
            onGoHome(null);
        }
        else {
            if (currNode != null && currNode != undefined)  {
                var camController = scope.getApplication().getViViZCameraController();
                var ort = SmartVizX.Utils.getCameraRotationFromEntity(currNode);
                camController.moveToPositionOrientation(currNode.getPosition(), ort);
            }
        }

        setupScene();

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.MainViewStateUI);
        addRemoveEventHandlers(true);
    }

    scope.MainViewState_updateInternal = function(_dt)  {
        if (firstTime)  {
            var sceneTypesToCheck = [SmartVizX.ApplicationSceneData.SceneTypes.ST_Floor];
            var allTypesLoaded = true;
            for (var i = 0; i < sceneTypesToCheck.length; i++) {
                if (SmartVizX.Utils.isChildSceneTypeLoaded(mainScene, sceneTypesToCheck[i]) === false)   {
                    allTypesLoaded = false;
                    break;
                }
            }
            if (allTypesLoaded) {
                scope.getViVizUI().setLoadingVisible(false);
                scope.getViVizUI().setEnabled(true);
                firstTime = false;
            }
        }
        if (allPaths)   {
            var count = allPaths.length;
            for (var i = 0; i < count; i++) {
                allPaths[i].update(_dt);
            }
        }
    }

    function setupScene()   {
        var allChildScens = mainScene.getAllChildScenes();
        if (allChildScens)  {
            for (var i = 0; i < allChildScens.length; i++)  {
                if (allChildScens[i])   {
                    allChildScens[i].setPhysicsEnabled(true);

                    var floors = allChildScens[i].getAllChildScenes();
                    if (floors)  {
                        for (var f = 0; f < floors.length; f++) {
                            floors[f].setPhysicsEnabled(false);
                            var selection = SmartVizX.Utils.getImmediateChildScenesOfType(floors[f], SmartVizX.ApplicationSceneData.SceneTypes.ST_FloorSelection);
                            if (selection && selection.length > 0)  {
                                selection[0].entity.enabled = false;
                            }

                            var apartments = floors[f].getAllChildScenes();
                            if (apartments && apartments.length > 0) {
                                var apCount = apartments.length;
                                for (var a = 0; a < apCount; a++)   {
                                    apartments[a].entity.enabled = false;
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    function addRemoveEventHandlers(_add)   {
        if(_add)    {
            scope.getInputHandler().addOnEvent('onTouchUp', onTouchUp);
            scope.getInputHandler().addOnEvent('onPointerMove', onPointerMove);
            scope.getInputHandler().addOnEvent('onNext', onNext);
            scope.getInputHandler().addOnEvent('onPrevious', onPrevious);
            scope.getInputHandler().addOnEvent('onAerialView', onAerialView);
            scope.getInputHandler().addOnEvent('onGoHome', onGoHome);
            var camController = scope.getApplication().getViViZCameraController();
            if (camController)  {
                camController.addOnEvent('onTargetReached', onTargetReached);
                camController.addOnEvent('onTargetAlmostReached', onTargetReached);
            }
            scope.getViVizUI().addOnEvent('onNext', onNext);
            scope.getViVizUI().addOnEvent('onPrevious', onPrevious);
            scope.getViVizUI().addOnEvent('onAerialView', onAerialView);
            scope.getViVizUI().addOnEvent('onGoHome', onGoHome);
        }
        else {
            scope.getInputHandler().removeOnEvent(onTouchUp);
            scope.getInputHandler().removeOnEvent(onPointerMove);
            scope.getInputHandler().removeOnEvent(onNext);
            scope.getInputHandler().removeOnEvent(onPrevious);
            scope.getInputHandler().removeOnEvent(onAerialView);
            scope.getInputHandler().removeOnEvent(onGoHome);
            var camController = scope.getApplication().getViViZCameraController();
            if (camController)  {
                camController.removeOnEvent(onTargetReached);
                camController.removeOnEvent(onTargetReached);
            }

            scope.getViVizUI().removeOnEvent(onNext);
            scope.getViVizUI().removeOnEvent(onPrevious);
            scope.getViVizUI().removeOnEvent(onAerialView);
            scope.getViVizUI().removeOnEvent(onGoHome);
        }
    }
}

SmartVizX.MainViewState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.MainViewState.prototype.constructor = SmartVizX.MainViewState;

SmartVizX.MainViewState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.MainViewState_destroyInternal();
}

SmartVizX.MainViewState.prototype.enterState = function(_startData)    {
    this.MainViewState_enterStateInternal(_startData);
}

SmartVizX.MainViewState.prototype.exitState = function()  {
    this.MainViewState_exitStateInternal();
}

SmartVizX.ApplicationState.prototype.pauseState = function()    {
    this.MainViewState_pauseStateInternal();
}

SmartVizX.ApplicationState.prototype.resumeState = function(_isLoop)  {
    this.MainViewState_resumeStateInternal(_isLoop);
}

SmartVizX.MainViewState.prototype.update = function(_dt)  {
    this.MainViewState_updateInternal(_dt);
}
