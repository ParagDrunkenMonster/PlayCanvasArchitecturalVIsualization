'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.ApplicationState = function(_name, _application, _inputHandler)   {
    var name = _name;
    var application = _application;
    var inputHandler = _inputHandler;

    var scope = this;

    (function()    {

    })();

    scope.ApplicationState_destroyInternal = function() {

    }

    scope.ApplicationState_getNameInternal = function()    {
        return name;
    }

    scope.ApplicationState_isStateInternal = function(_stateName) {
        return this.name == _stateName;
    }

    scope.ApplicationState_canStartStateInternal = function(_stateData) {
        return true;
    }

    scope.getApplication = function()  {
        return application;
    }

    scope.getProject = function()  {
        return application.getProject();
    }

    scope.getInputHandler = function() {
        return inputHandler;
    }

    scope.getViVizUI = function()   {
        return application.getViVizUI();
    }

    scope.getPCApp = function() {
        return application.getPCApp();
    }

    scope.getCharacterController = function()   {
        return application.getCharacterController();
    }

    scope.getTextureManager = function()    {
        return application.getTextureManager();
    }

    SmartVizX.ApplicationStateMachine.addState(scope);
}

SmartVizX.ApplicationState.prototype.destroy = function()    {
    this.ApplicationState_destroyInternal();
}

SmartVizX.ApplicationState.prototype.enterState = function(_startData)    {

}

SmartVizX.ApplicationState.prototype.exitState = function()  {

}

SmartVizX.ApplicationState.prototype.pauseState = function()    {

}

SmartVizX.ApplicationState.prototype.resumeState = function(_isLoop)  {

}

SmartVizX.ApplicationState.prototype.update = function(_delta_time)  {

}

SmartVizX.ApplicationState.prototype.pushState = function(_stateName, _startData)  {
    SmartVizX.ApplicationStateMachine.pushState(_stateName, _startData);
}

SmartVizX.ApplicationState.prototype.popState = function()  {
    SmartVizX.ApplicationStateMachine.popState();
}

SmartVizX.ApplicationState.prototype.isState = function(_stateName)  {
    return this.ApplicationState_isStateInternal(_stateName);
}

SmartVizX.ApplicationState.prototype.getName = function()  {
    return this.ApplicationState_getNameInternal();
}

SmartVizX.ApplicationState.prototype.canStartState = function(_stateData)    {
    return this.ApplicationState_canStartStateInternal(_stateData);
}

SmartVizX.ApplicationState.prototype.canChangeState = function(_nextStateName, _stateData)  {
    return SmartVizX.ApplicationStateMachine.canChangeState(_nextStateName, _stateData);
}
