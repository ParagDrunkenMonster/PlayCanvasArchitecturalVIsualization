'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.AerialViewState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'AerialViewState', _application, _inputHandler);

    var mainScene;
    var enableTouch = false;

    var scope = this;
    (function() {

    })();

    scope.MainViewState_destroyInternal = function()    {

    }

    function onGoHome(_data)    {
        if (enableTouch)    {
            scope.pushState('MainViewState');
        }
    }

    function onBack(_data)  {
        if (enableTouch)    {
            scope.popState();
        }
    }

    function onTouchUp(_data)   {
        if (enableTouch && mainScene)    {
            var selectedData = {};
            if (SmartVizX.Utils.selectScene(scope.getApplication(), _data, selectedData))  {
                var sceneSelected = selectedData['scene'];
                if (sceneSelected)  {
                    var sceneName = sceneSelected.getSceneName();
                    if (SmartVizX.Utils.isSceneType(sceneSelected, SmartVizX.ApplicationSceneData.SceneTypes.ST_Building))  {
                        sceneSelected.setPhysicsEnabled(false);
                        var allBuildings = SmartVizX.Utils.getImmediateChildScenesOfType(mainScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_Building);
                        if (allBuildings)   {
                            var count = allBuildings.length;
                            for (var i = 0; i < count; i++) {
                                allBuildings[i].setPhysicsEnabled(false);
                            }
                        }
                        //application.getProject().prioritizeLoading(sceneSelected, [SmartVizX.ApplicationSceneData.SceneTypes.ST_Furniture]);
                        //var chngData = {scene:sceneSelected, backStateData:{state:scope.getName(), scene:mainScene} };
                        var chngData = {scene:sceneSelected};
                        scope.pushState('BuildingViewState', chngData);
                    }
                }
            }
        }
    }

    function onTargetReached(_data)  {
        enableTouch = true;
    }

    scope.MainViewState_enterStateInternal = function(_startData)  {
        mainScene = scope.getProject().getMainScene();
        addRemoveEventHandlers(true);
        enterStateInternal();
    }

    function enterStateInternal()   {
        var camController = scope.getApplication().getViViZCameraController();

        var arielViewDataArr = SmartVizX.Utils.getSceneNodeFromSceneData(mainScene, 'AerialView');
        if (arielViewDataArr && arielViewDataArr.length > 0)    {
            var aerialViewCamData = arielViewDataArr[0];
            if (aerialViewCamData )  {
                var camController = scope.getApplication().getViViZCameraController();
                if (camController instanceof SmartVizX.ViViZCameraController)   {
                    var node = aerialViewCamData['entity'];
                    var ort = SmartVizX.Utils.getCameraRotationFromEntity(node);
                    camController.moveToPositionOrientation(node.getPosition(), ort);
                    enableTouch = false;
                }
            }
        }

        var allChildScens = scope.getProject().getAllScenesByTypeName(SmartVizX.ApplicationSceneData.getSceneNameByID(SmartVizX.ApplicationSceneData.SceneTypes.ST_Building));
        if (allChildScens)  {
            var count = allChildScens.length;
            for (var i = 0; i < count; i++) {
                allChildScens[i].setPhysicsEnabled(true);
            }
        }

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.AerialViewStateUI);
    }

    scope.MainViewState_exitStateInternal = function()   {
        addRemoveEventHandlers(false);
    }

    scope.MainViewState_pauseStateInternal = function()  {
        addRemoveEventHandlers(false);
    }

    scope.MainViewState_resumeStateInternal = function(_isLoop)   {
        addRemoveEventHandlers(true);
        enterStateInternal();
    }

    scope.MainViewState_updateInternal = function(_dt)  {

    }

    function addRemoveEventHandlers(_add)   {
        if(_add)    {
            scope.getInputHandler().addOnEvent('onTouchUp', onTouchUp);
            scope.getInputHandler().addOnEvent('onBack', onBack);
            var camController = scope.getApplication().getViViZCameraController();
            if (camController)  {
                camController.addOnEvent('onTargetReached', onTargetReached);
                camController.addOnEvent('onTargetAlmostReached', onTargetReached);
            }
            scope.getViVizUI().addOnEvent('onGoHome', onGoHome);
            scope.getViVizUI().addOnEvent('onBack', onBack);
        }
        else {
            scope.getInputHandler().removeOnEvent(onTouchUp);
            scope.getInputHandler().removeOnEvent(onBack);
            var camController = scope.getApplication().getViViZCameraController();
            if (camController)  {
                camController.removeOnEvent(onTargetReached);
                camController.removeOnEvent(onTargetReached);
            }
            scope.getViVizUI().removeOnEvent(onGoHome);
            scope.getViVizUI().removeOnEvent(onBack);
        }
    }
}

SmartVizX.AerialViewState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.AerialViewState.prototype.constructor = SmartVizX.AerialViewState;

SmartVizX.AerialViewState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.MainViewState_destroyInternal();
}

SmartVizX.AerialViewState.prototype.enterState = function(_startData)    {
    this.MainViewState_enterStateInternal(_startData);
}

SmartVizX.AerialViewState.prototype.exitState = function()  {
    this.MainViewState_exitStateInternal();
}

SmartVizX.ApplicationState.prototype.pauseState = function()    {
    this.MainViewState_pauseStateInternal();
}

SmartVizX.ApplicationState.prototype.resumeState = function(_isLoop)  {
    this.MainViewState_resumeStateInternal(_isLoop);
}

SmartVizX.AerialViewState.prototype.update = function(_dt)  {
    this.MainViewState_updateInternal(_dt);
}
