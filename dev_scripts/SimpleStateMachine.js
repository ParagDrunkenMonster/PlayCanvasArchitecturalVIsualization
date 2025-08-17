'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.SimpleStateMachine =  function()    {

    var scope = this;
    var states = {};
    var transitions = [];
    var canChangeState = true;
    var currState = undefined;

    (function() {

    })();

    scope.SimpleStateMachine_destroyInternal = function() {
        states = {};
        transitions = [];

        scope = undefined;
    }

    scope.SimpleStateMachine_addNewStateInternal = function(_name, _beginStateFun, _updateStateFun, _endStateFun)   {
        if (_name in states)    {
            console.error("State name with '" + _name + "' already exist!");
            return;
        }

        states[_name] = {begin: _beginStateFun, update: _updateStateFun, end: _endStateFun, data: {}};
    }

    scope.SimpleStateMachine_addTransitionInternal = function(_transitionFun) {
        if (_transitionFun in transitions)  {
            return;
        }

        transitions.push(_transitionFun);
    }

    scope.SimpleStateMachine_updateInternal = function(_dt) {
        if (canChangeState) {
            var transCount = transitions.length;
            for (var i = 0; i < transCount; i++)    {
                var newStateData = transitions[i](currState);
                if (newStateData != undefined && newStateData.state && newStateData.state != currState && newStateData.state in states)    {
                    scope.SimpleStateMachine_setStateInternal(newStateData.state, newStateData.startData);
                }
            }
        }

        if (currState != null && currState != undefined && currState != '' && states[currState].update) {
            states[currState].update({state:currState, data:states[currState].data}, _dt);
        }
    }

    scope.SimpleStateMachine_setCanChangeStateInternal = function(_canChange)   {
        canChangeState = _canChange;
    }

    scope.SimpleStateMachine_getCanChangeStateInternal = function() {
        return canChangeState;
    }

    scope.SimpleStateMachine_setStateInternal = function(_state, _startData)    {
        if (_state in states)   {
            if (currState != undefined && currState != "")  {
                if (states[currState].end)  {
                    states[currState].end({state:currState, data:states[currState].data}, {state:_state, data:states[_state].data});
                }
            }
            if (states[_state].begin)   {
                states[_state].begin({state:currState, data:currState?states[currState].data:undefined}, {state:_state, data:states[_state].data}, _startData);
            }
            currState = _state;
        }
        else {
            console.error('Can not change state to "' + _state + '"');
        }
    }
}

SmartVizX.SimpleStateMachine.prototype.destroy = function()  {
    this.SimpleStateMachine_destroyInternal();
}

SmartVizX.SimpleStateMachine.prototype.addNewState = function(_name, _beginStateFun, _updateStateFun, _endStateFun)  {
    this.SimpleStateMachine_addNewStateInternal(_name, _beginStateFun, _updateStateFun, _endStateFun);
}

SmartVizX.SimpleStateMachine.prototype.addTransition = function(_transitionFun)  {
    this.SimpleStateMachine_addTransitionInternal(_transitionFun);
}

SmartVizX.SimpleStateMachine.prototype.update = function(_dt)  {
    this.SimpleStateMachine_updateInternal(_dt);
}

SmartVizX.SimpleStateMachine.prototype.setCanChangeState = function(_canChange)  {
    this.SimpleStateMachine_setCanChangeStateInternal(_canChange);
}

SmartVizX.SimpleStateMachine.prototype.getCanChangeState = function()  {
    return this.SimpleStateMachine_getCanChangeStateInternal();
}

SmartVizX.SimpleStateMachine.prototype.setState = function(_state, _startData)  {
    return this.SimpleStateMachine_setStateInternal(_state, _startData);
}
