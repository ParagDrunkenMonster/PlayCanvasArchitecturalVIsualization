'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.PannoTourSelectionState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'PannoTourSelectionState', _application, _inputHandler);

    var pannoTourSelectoinScene = null;
    var enableTouch = false;
    var gotoStateAfterFadeData;

    var enterCamPos;
    var enterCamRot;

    var scope = this;

    scope.PannoTourSelectionState_destroyInternal = function()    {

    }

    function onFadedToBlack(data) {
        if (gotoStateAfterFadeData && scope.canChangeState(gotoStateAfterFadeData.state, gotoStateAfterFadeData.data))   {
            scope.pushState(gotoStateAfterFadeData.state, gotoStateAfterFadeData.data);
        }
    }

    function onBack(_data)  {
        if (!enableTouch)    {
            return;
        }

        scope.popState();
    }

    function onClosePannoTourSelection(_data)   {
        if (!enableTouch)    {
            return;
        }

        scope.popState();
        scope.getViVizUI().hidePannoSelector();
    }

    function onPannoTourSelected(_data) {
        if (!enableTouch)    {
            return;
        }

        var pannoTourScenes = SmartVizX.Utils.getImmediateChildScenesOfType(pannoTourSelectoinScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_PannoTour);
        if (pannoTourScenes[_data.id])  {
            var cngStateData = {scene:pannoTourScenes[_data.id]};
            if (scope.canChangeState('PannoTourState', cngStateData))   {
                scope.getViVizUI().hidePannoSelector();
                scope.getViVizUI().fadeToBlack(true);
                gotoStateAfterFadeData = {state:'PannoTourState', data:cngStateData};
            }
        }
    }

    scope.PannoTourSelectionState_enterStateInternal = function(_startData) {
        addRemoveEventHandlers(true);
        enableTouch = true;
        pannoTourSelectoinScene = _startData.scene;
        var camController = scope.getApplication().getViViZCameraController();
        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.PannoTourSelectionUI);

        var pannoTourScenes = SmartVizX.Utils.getImmediateChildScenesOfType(pannoTourSelectoinScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_PannoTour);

        var pannoTourData = {pannoTours:[]};
        if (pannoTourScenes) {
            var count = pannoTourScenes.length;
            for (var i = 0; i < count; i++) {
                var displayText = pannoTourScenes[i].getDisplayText();
                pannoTourData.pannoTours.push({text: displayText, id: i});
            }
        }

        enterCamPos = camController.getPosition().clone();
        enterCamRot = camController.getRotation().clone();

        scope.getViVizUI().showPannoSelector(pannoTourData);
    }

    scope.PannoTourSelectionState_exitStateInternal = function() {
        gotoStateAfterFadeData = undefined;
        addRemoveEventHandlers(false);
    }

    scope.PannoTourSelectionState_pauseStateInternal = function() {
        gotoStateAfterFadeData = undefined;
        addRemoveEventHandlers(false);

        var camController = scope.getApplication().getViViZCameraController();

        enterCamPos = camController.getPosition().clone();
        enterCamRot = camController.getRotation().clone();
    }

    scope.PannoTourSelectionState_resumeStateInternal = function()    {
        addRemoveEventHandlers(true);
        enableTouch = true;
        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.PannoTourSelectionUI);

        var pannoTourScenes = SmartVizX.Utils.getImmediateChildScenesOfType(pannoTourSelectoinScene, SmartVizX.ApplicationSceneData.SceneTypes.ST_PannoTour);

        var pannoTourData = {pannoTours:[]};
        if (pannoTourScenes) {
            var count = pannoTourScenes.length;
            for (var i = 0; i < count; i++) {
                var displayText = pannoTourScenes[i].getDisplayText();
                pannoTourData.pannoTours.push({text: displayText, id: i});
            }
        }

        var camController = scope.getApplication().getViViZCameraController();
        camController.setPositionOrientation(enterCamPos, enterCamRot);

        scope.getViVizUI().showPannoSelector(pannoTourData);
    }

    scope.PannoTourSelectionState_updateInternal = function(_dt)  {

    }

    function addRemoveEventHandlers(_add)   {
        if(_add)    {
            scope.getViVizUI().addOnEvent('onClosePannoTourSelection', onClosePannoTourSelection);
            scope.getViVizUI().addOnEvent('onPannoTourSelected', onPannoTourSelected);
            scope.getViVizUI().addOnEvent('onFadedToBlack', onFadedToBlack);
        }
        else {
            scope.getViVizUI().removeOnEvent(onClosePannoTourSelection);
            scope.getViVizUI().removeOnEvent(onPannoTourSelected);
            scope.getViVizUI().removeOnEvent(onFadedToBlack);
        }
    }
}

SmartVizX.PannoTourSelectionState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.PannoTourSelectionState.prototype.constructor = SmartVizX.PannoTourSelectionState;

SmartVizX.PannoTourSelectionState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.PannoTourSelectionState_destroyInternal();
}

SmartVizX.PannoTourSelectionState.prototype.enterState = function(_startData)    {
    this.PannoTourSelectionState_enterStateInternal(_startData);
}

SmartVizX.PannoTourSelectionState.prototype.exitState = function()  {
    this.PannoTourSelectionState_exitStateInternal();
}

SmartVizX.PannoTourSelectionState.prototype.pauseState = function()    {
    this.PannoTourSelectionState_pauseStateInternal();
}

SmartVizX.PannoTourSelectionState.prototype.resumeState = function(_isLoop)  {
    this.PannoTourSelectionState_resumeStateInternal(_isLoop);
}

SmartVizX.PannoTourSelectionState.prototype.update = function(_dt)  {
    this.PannoTourSelectionState_updateInternal(_dt);
}
