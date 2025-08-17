'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.EventHandler = function(_protectedVars, _protectedFuns)   {
    var protectedVars = _protectedVars || {};
    var protectedFuns = _protectedFuns || {};
    var enabled = false;
    var onEventCallbacks = {};

    var scope = this;

    (function() {

    })

    scope.EventHandler_destroyInternal = function()  {
        onEventCallbacks = {};
        protectedVars = undefined;
        protectedFuns = undefined;
        scope = undefined;
    }

    scope.EventHandler_setEnabledInternal = function(isEnabled)   {
        enabled = isEnabled;
    }

    scope.EventHandler_getEnabledInternal = function()  {
        return enabled;
    }

    scope.EventHandler_addOnEventInternal = function(event, callbackFun, callBackID) {
        if (event == undefined || event == null || event == '' || callbackFun == undefined || callbackFun == null)  {
            console.error('Unable to add event...');
            return;
        }

        if (onEventCallbacks[event] == undefined || onEventCallbacks[event] == null)
        {
            onEventCallbacks[event] = [];
        }

        var canAddEvent = true;

        var callbacks = onEventCallbacks[event];
        if (callbacks)  {
            var count = callbacks.length;
            for (var i = 0; i < count; i++) {
                var currCallback = callbacks[i];
                if (currCallback.callbackFun == callbackFun)    {
                    canAddEvent = false;
                    break;
                }
            }
        }

        if (canAddEvent)    {
            onEventCallbacks[event].push({callbackFun: callbackFun, callBackID:callBackID});
        }
    }

    scope.EventHandler_removeOnEventInternal = function(callbackFun) {
        if (callbackFun == null || callbackFun == undefined)    {
            console.error('Unable to remove event...');
        }

        for (var event in onEventCallbacks)    {
            var callbacks = onEventCallbacks[event];
            var count = callbacks.length;
            var itemsToRemove = [];
            for (var i = 0; i < count; i++) {
                var currCallback = callbacks[i];
                if (currCallback.callbackFun == callbackFun)    {
                    itemsToRemove.push(i);
                }
            }

            count = itemsToRemove.length;
            for (var i = 0; i < count; i++) {
                callbacks.splice(itemsToRemove[i], 1);
            }
        }
    }

    protectedFuns.executeEventCallbacks = function(event, eventData)   {
        if (enabled === false)  {
            return;
        }
        var callbacks = onEventCallbacks[event];
        if (callbacks)   {
            if (eventData == null || eventData == undefined)
                eventData = {};
            var count = callbacks.length;
            for (var i = 0; i < count; i++) {
                if (i < callbacks.length)  {
                    eventData['callBackID'] = callbacks[i].callBackID;
                    callbacks[i].callbackFun(eventData);
                }
                else {
                    break;
                }
            }
        }
    }
}

SmartVizX.EventHandler.prototype.update = function(delta_time)  {

}

SmartVizX.EventHandler.prototype.setEnabled = function(enabled) {
    this.EventHandler_setEnabledInternal(enabled);
}

SmartVizX.EventHandler.prototype.getEnabled = function() {
    return this.EventHandler_getEnabledInternal();
}

SmartVizX.EventHandler.prototype.addOnEvent = function(event, callbackFun, callBackID) {
    this.EventHandler_addOnEventInternal(event, callbackFun, callBackID);
}

SmartVizX.EventHandler.prototype.removeOnEvent = function(callbackFun) {
    this.EventHandler_removeOnEventInternal(callbackFun);
}

SmartVizX.EventHandler.prototype.destroy = function() {
    this.EventHandler_destroyInternal();
}
