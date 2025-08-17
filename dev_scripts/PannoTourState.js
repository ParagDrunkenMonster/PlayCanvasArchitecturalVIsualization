'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.PannoTourState = function(_application, _inputHandler)   {
    SmartVizX.ApplicationState.call(this, 'PannoTourState', _application, _inputHandler);

    var isSphereReady = false;
    var pannoTourScene = null;
    var enableTouch = false;
    var pannoSphere = undefined;
    var pannoProject;

    var enterCamPos;
    var enterCamRot;

    var exit = false;

    var scope = this;

    (function()    {
        if (pannoSphere == undefined || pannoSphere == null)    {
            pannoSphere = new SmartVizX.PanoSphere(scope.getPCApp(), function(_meshInst)  {
                    isSphereReady = true;
                }, function(_err)   {
                    isSphereReady = false;
                    console.error(_err);
                })
        }
    })();

    scope.PannoTourState_destroyInternal = function()    {
        if (pannoSphere) {
            pannoSphere.destroy();
        }
    }

    function onBack(_data)  {
        if (!enableTouch)    {
            return;
        }

        scope.getViVizUI().fadeToBlack();
        exit = true;
    }

    function onFadedToBlack(data) {
        if (exit)   {
            scope.popState();
        }
    }

    scope.PannoTourState_enterStateInternal = function(_startData) {
        addRemoveEventHandlers(true);
        enableTouch = true;
        exit = false;
        pannoTourScene = _startData.scene;

        var mainScene = scope.getProject().getMainScene();
        mainScene.entity.enabled = false;
        var camController = scope.getApplication().getViViZCameraController();

        enterCamPos = camController.getPosition();
        enterCamRot = camController.getRotation();

        camController.setPositionOrientation(pc.Vec3.ZERO, pc.Quat.IDENTITY);
        pannoSphere.setEnabled(true);

        var path = SmartVizX.Settings.PannoTourDirectory + pannoTourScene.entity.name;
        pannoProject = new SmartVizX.PannoProject(scope.getPCApp(), scope.getTextureManager(), pannoSphere, scope.getInputHandler(), camController, scope.getViVizUI(), path);

        camController.setPannoCamera();
        camController.setPannoTourStatePause(false);

        scope.getViVizUI().setUIType(SmartVizX.ViViZUI_TYPE.PannoTourUI);
    }

    scope.PannoTourState_exitStateInternal = function() {
        addRemoveEventHandlers(false);
        var mainScene = scope.getProject().getMainScene();
        mainScene.entity.enabled = true;

        var camController = scope.getApplication().getViViZCameraController();
        camController.setPositionOrientation(enterCamPos, enterCamRot);

        pannoSphere.setEnabled(false);

        pannoProject.destroy();
        pannoProject = undefined;
    }

    scope.PannoTourState_pauseStateInternal = function() {
        addRemoveEventHandlers(false);
    }

    scope.PannoTourState_resumeStateInternal = function()    {
        addRemoveEventHandlers(true);
    }

    scope.PannoTourState_updateInternal = function(_dt)  {
        if (pannoProject)   {
            pannoProject.update(_dt);
        }
    }

    scope.PannoTourState_canStartStateInternal = function(_stateData)   {
        return isSphereReady;
    }

    function addRemoveEventHandlers(_add)   {
        if(_add)    {
            scope.getViVizUI().addOnEvent('onBack', onBack);
            scope.getViVizUI().addOnEvent('onFadedToBlack', onFadedToBlack);
        }
        else {
            scope.getViVizUI().removeOnEvent(onBack);
            scope.getViVizUI().removeOnEvent(onFadedToBlack);
        }
    }
}

SmartVizX.PannoTourState.prototype = Object.create( SmartVizX.ApplicationState.prototype );
SmartVizX.PannoTourState.prototype.constructor = SmartVizX.PannoTourState;

SmartVizX.PannoTourState.prototype.destroy = function()    {
    SmartVizX.ApplicationState.prototype.destroy.call(this);
    this.PannoTourState_destroyInternal();
}

SmartVizX.PannoTourState.prototype.enterState = function(_startData)    {
    this.PannoTourState_enterStateInternal(_startData);
}

SmartVizX.PannoTourState.prototype.exitState = function()  {
    this.PannoTourState_exitStateInternal();
}

SmartVizX.PannoTourState.prototype.pauseState = function()    {
    this.PannoTourState_pauseStateInternal();
}

SmartVizX.PannoTourState.prototype.resumeState = function(_isLoop)  {
    this.PannoTourState_resumeStateInternal(_isLoop);
}

SmartVizX.PannoTourState.prototype.update = function(_dt)  {
    this.PannoTourState_updateInternal(_dt);
}

SmartVizX.PannoTourState.prototype.canStartState = function(_stateData)    {
    var can = SmartVizX.ApplicationState.prototype.canStartState.call(this, _stateData);
    return can && this.PannoTourState_canStartStateInternal(_stateData);
}
