'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.ApplicationStateMachine = (function() {
    var states = {};
    var stateStack = [];

    var destroyInternal = function()    {
        stateStack = [];
        for (var key in states) {
            var value = states[key];
            value.destroy();
        }
        states = {};
    }

    var addStateInternal = function(_state)   {
        if (_state == undefined || _state == null || _state.stateMachine != null) {
            console.error("One state can't be in multiple state machine, please remove it from current state machine");
            return;
        }

        var name = _state.getName();

        if (name == null || name === '')    {
            console.error("State should have a name");
            return;
        }

        if (states[name])   {
            console.error("State with name '" + name + "' already exist.");
            return;
        }

        states[name] = _state;
    }

    var removeStateInternal = function(_state)   {
        if (_state && states[_state.getName()]) {
            delete states[_state.getName()];
        }
    }

    var updateInternal = function(_dt)    {
        if (stateStack && stateStack.length > 0)    {
            states[stateStack[stateStack.length-1]].update(_dt);
        }
    }

    var pushStateInternal = function(_stateName, _startData)  {
        var statePushed = false;
        var stackSize = stateStack.length;
        if (_stateName in states)   {
            var inStack = stateStack.indexOf(_stateName);
            if (inStack >= 0)   {
                if (inStack < (stackSize - 1))  {
                    var prvState = states[stateStack[stackSize - 1]];
                    for (var i = inStack + 1; i < stackSize; i++) {
                        states[stateStack[i]].exitState();
                    }

                    stateStack.splice(inStack + 1, stackSize - (inStack + 1));
                    states[stateStack[inStack]].resumeState(true);
                    statePushed = true;
                }
            }
            else {
                if (stackSize > 0)  {
                    states[stateStack[stackSize - 1]].pauseState();
                }
                stateStack.push(_stateName);
                states[stateStack[stateStack.length - 1]].enterState(_startData);
                statePushed = true;
            }
        }

        if (statePushed === false) {
            console.log('Unable to push state');
        }
    }

    var popStateInternal = function() {
        var stackSize = stateStack.length;
        if (stackSize > 0) {
            states[stateStack[stackSize - 1]].exitState();
            stateStack.splice(stackSize - 1, 1);
            stackSize = stateStack.length;
            if (stackSize > 0)  {
                states[stateStack[stateStack.length - 1]].resumeState(false);
            }
        }
    }

    var canChangeStateInternal = function(_nextStateName, _stateData)  {
        if (_nextStateName in states)   {
            if (states[_nextStateName]) {
                return states[_nextStateName].canStartState(_stateData);
            }
        }
        return false;
    }

    return {addState: addStateInternal, destroy: destroyInternal, update: updateInternal, pushState: pushStateInternal, popState: popStateInternal, canChangeState: canChangeStateInternal};
})();
