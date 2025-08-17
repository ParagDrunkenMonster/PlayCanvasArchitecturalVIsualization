'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.ViVizInputHandler = function(_domElement)   {
    var protectedVars = {};
    var protectedFuns = {};
    SmartVizX.EventHandler.call(this, protectedVars, protectedFuns);

    var EventFlags = {
        Forward : 1 << 0,
        Backward : 1 << 1,
        Right : 1 << 2,
        Left : 1 << 3,
        LookUp : 1 << 4,
        LookDown : 1 << 5,
        LookLeft : 1 << 6,
        LookRight : 1 << 7,
        MoveUp : 1 << 8,
        MoveDown : 1 << 9,
    }

    var domElement = ( _domElement !== undefined ) ? _domElement : document;
    var onEventCallbacks = {};
    var currKeyEventsType = 0;
    var touchDown = false;
    var prvTouchPosition;
    var debugContainer;
    var touchDownTouchData;
    var lastTouchMoveEvent;//only used in ios
    var isDeviceMotionEnabled = false;

	var scope = this;

    (function(){
        currKeyEventsType = 0;
        touchDown = false;
        prvTouchPosition = {x:-1, y:-1};

        window.addEventListener( 'keydown', onKeyDown, false );
        window.addEventListener( 'keyup', onKeyUp, false );

        if(window.DeviceMotionEvent)
        {
            window.addEventListener("devicemotion", motion, false);
        }

        if(window.DeviceOrientationEvent)   {
            window.addEventListener("deviceorientation", orientation, false);
        }

        domElement.addEventListener( 'mousedown', onMouseDown, false );
        domElement.addEventListener( 'mousemove', onMouseMove, false );
        domElement.addEventListener( 'mouseup', onMouseUp, false );

        document.addEventListener( 'mouseup', onMouseUpDocument, false );

    	domElement.addEventListener( 'touchstart', onTouchStart );
        domElement.addEventListener( 'touchmove', onTouchMove );
        domElement.addEventListener( 'touchend', onTouchEnd );
        domElement.addEventListener( 'touchcancel', onTouchCancel );

        //document.addEventListener( 'touchend', onTouchUpDocument );

        debugContainer = document.getElementById('Debug');

        _domElement = undefined;
        touchDownTouchData = undefined;
    })();

    scope.ViVizInputHandler_destroyInternal = function() {

        window.removeEventListener( 'keydown', onKeyDown, false );
        window.removeEventListener( 'keyup', onKeyUp, false );

        if(window.DeviceMotionEvent){
            window.removeEventListener("devicemotion", motion, false);
        }

        if(window.DeviceOrientationEvent)   {
            window.removeEventListener("deviceorientation", orientation, false);
        }

        domElement.removeEventListener( 'mousedown', onMouseDown, false );
        domElement.removeEventListener( 'mousemove', onMouseMove, false );
        domElement.removeEventListener( 'mouseup', onMouseUp, false );

        document.removeEventListener( 'mouseup', onMouseUpDocument, false );

        domElement.removeEventListener( 'touchstart', onTouchStart );
        domElement.removeEventListener( 'touchmove', onTouchMove );
        domElement.removeEventListener( 'touchend', onTouchEnd );
        domElement.removeEventListener( 'touchcancel', onTouchCancel );

        document.removeEventListener( 'touchend', onTouchUpDocument );

        scope = undefined;
        domElement = undefined;

        onEventCallbacks = {};
        currKeyEventsType = 0;
        debugContainer = undefined;
        touchDownTouchData = undefined;
        protectedVars = undefined;
        protectedFuns = undefined;
    }

    function onKeyDown(_event)    {
        if ( scope.getEnabled() === false ) {
            return;
        }

        if (_event.keyCode == 87)  {//w keyCode
            currKeyEventsType = currKeyEventsType | EventFlags.Forward;
        }

        if (_event.keyCode == 83)    {//s keyCode
            currKeyEventsType = currKeyEventsType | EventFlags.Backward;
        }

        if (_event.keyCode == 65)    {//a keyCode
            currKeyEventsType = currKeyEventsType | EventFlags.Left;
        }

        if (_event.keyCode == 68)    {//d keyCode
            currKeyEventsType = currKeyEventsType | EventFlags.Right;
        }

        if (_event.keyCode == 37)    {//left keyCode
            currKeyEventsType = currKeyEventsType | EventFlags.LookLeft;
        }

        if (_event.keyCode == 39)    {//Right keyCode
            currKeyEventsType = currKeyEventsType | EventFlags.LookRight;
        }

        if (_event.keyCode == 38)    {//Up keyCode
            currKeyEventsType = currKeyEventsType | EventFlags.LookUp;
        }

        if (_event.keyCode == 40)    {//Down keyCode
            currKeyEventsType = currKeyEventsType | EventFlags.LookDown;
        }

        if (_event.keyCode == 33)    {//page up
            currKeyEventsType = currKeyEventsType | EventFlags.MoveUp;
        }

        if (_event.keyCode == 34)    {//page down
            currKeyEventsType = currKeyEventsType | EventFlags.MoveDown;
        }
    }

    function onKeyUp(_event)  {

        if ( scope.getEnabled() === false ) {
            return;
        }

        if (SmartVizX.Settings.handleDebugEvents)   {
            handleDebugKeyUpEvents(_event);
        }

        protectedFuns.executeEventCallbacks('onKeyUp', { keyCode:event.keyCode });

        if (_event.keyCode == 87)  {//w keyCode
            currKeyEventsType = currKeyEventsType ^ EventFlags.Forward;
        }

        if (_event.keyCode == 83)    {//s keyCode
            currKeyEventsType = currKeyEventsType ^ EventFlags.Backward;
        }

        if (_event.keyCode == 65)    {//a keyCode
            currKeyEventsType = currKeyEventsType ^ EventFlags.Left;
        }

        if (_event.keyCode == 68)    {//d keyCode
            currKeyEventsType = currKeyEventsType ^ EventFlags.Right;
        }

        if (_event.keyCode == 37)    {//left keyCode
            currKeyEventsType = currKeyEventsType ^ EventFlags.LookLeft;
        }

        if (_event.keyCode == 39)    {//Right keyCode
            currKeyEventsType = currKeyEventsType ^ EventFlags.LookRight;
        }

        if (_event.keyCode == 38)    {//Up keyCode
            currKeyEventsType = currKeyEventsType ^ EventFlags.LookUp;
        }

        if (_event.keyCode == 40)    {//Down keyCode
            currKeyEventsType = currKeyEventsType ^ EventFlags.LookDown;
        }

        if (_event.keyCode == 33)    {//page up
            currKeyEventsType = currKeyEventsType ^ EventFlags.MoveUp;
        }

        if (_event.keyCode == 34)    {//page down
            currKeyEventsType = currKeyEventsType ^ EventFlags.MoveDown;
        }
    }

    function handleDebugKeyUpEvents(_event)  {
        switch (_event.keyCode)  {
            case 39:    {
                protectedFuns.executeEventCallbacks('onNext');
            }
            break;

            case 37:    {
                protectedFuns.executeEventCallbacks('onPrevious');
            }
            break;

            case 66:    {
                protectedFuns.executeEventCallbacks('onBack');
            }
            break;

            case 65:    {//A keyCode
                protectedFuns.executeEventCallbacks('onAerialView');
            }
            break;

            case 72:    {//H keyCode
                protectedFuns.executeEventCallbacks('onGoHome');
            }
            break;

            case 49:    {//1 keyCode
                protectedFuns.executeEventCallbacks('enableSceneMode', {mode:0});
            }
            break;

            case 50:    {//2 keyCode
                protectedFuns.executeEventCallbacks('enableSceneMode', {mode:1});
            }
            break;

            case 84:    {//t keyCode
                protectedFuns.executeEventCallbacks('onStartTour');
            }
            break;

            case 80:    {//p keyCode
                protectedFuns.executeEventCallbacks('showBalcony');
            }
            break;
        }
    }

    function motion(_event){
        if ( scope.getEnabled() === false ) {
            return;
        }

        if(window.DeviceMotionEvent)
        {
            var ort = window.orientation;
            var eventData = {Acceleration:{x:_event.acceleration.x, y:_event.acceleration.y, z:_event.acceleration.z}
                        , AngleAcceleration:{alpha:_event.rotationRate.alpha, beta:_event.rotationRate.beta, gamma:_event.rotationRate.gamma}
                        , AccelerationIncludingGravity:{x:_event.accelerationIncludingGravity.x, y:_event.accelerationIncludingGravity.y, z:_event.accelerationIncludingGravity.z}
                        , Orientation:ort};
            //document.getElementById("magnetometer").innerHTML = "Orientation: " + eventData.Orientation;
            protectedFuns.executeEventCallbacks('onAccelerometer', eventData);
        }
    }

    function orientation(_event){
        if ( scope.getEnabled() === false ) {
            return;
        }

        if(window.DeviceOrientationEvent)   {
            if (_event.alpha != null && _event.beta != null & _event.gamma != null && !isNaN(_event.alpha) && !isNaN(_event.beta) && !isNaN(_event.gamma))    {
                isDeviceMotionEnabled = true;
            }
            var ort = window.orientation;
            var eventData = {Angles:{alpha:_event.alpha, beta:_event.beta, gamma:_event.gamma}, Orientation:ort};
            protectedFuns.executeEventCallbacks('onDeviceOrientation', eventData);
        }
    }

    function onMouseDown(_event)  {
        if ( scope.getEnabled() === false ) {
            return;
        }

        _event.preventDefault();
        var localPos = {};
        getLocalPosition(_event, localPos);

        if (touchDown == false && isValidLocalTouch(localPos)) {
            if (_event.button === 0 ) {
                touchDown = true;
                protectedFuns.executeEventCallbacks('onTouchDown', { x: localPos.x, y: localPos.y});
                //debugContainer.innerHTML = 'Touch Down : ' + ' x : ' + localPos.x + ' y : ' + localPos.y;
            }
            prvTouchPosition.x = localPos.x;
            prvTouchPosition.y = localPos.y;
        }
    }

    function onMouseMove(_event)    {
        if ( scope.getEnabled() === false ) {
            return;
        }

        _event.preventDefault();
        var localPos = {};
        getLocalPosition(_event, localPos);

        if (isValidLocalTouch(localPos)) {
            if (prvTouchPosition.x != localPos.x || prvTouchPosition.y != localPos.y) {
                if (prvTouchPosition.x >= 0 && prvTouchPosition.y >= 0)    {
                    var deltaX = localPos.x - prvTouchPosition.x;
                    var deltaY = localPos.y - prvTouchPosition.y;
                    //debugContainer.innerHTML = 'Touch Move : ' + ' x : ' + localPos.x + ' y : ' + localPos.y;
                    if(touchDown)  {
                        protectedFuns.executeEventCallbacks('onTouchMove', { x: localPos.x, y: localPos.y, deltaX: deltaX, deltaY: deltaY});
                    }
                    else {
                        protectedFuns.executeEventCallbacks('onPointerMove', { x: localPos.x, y: localPos.y, deltaX: deltaX, deltaY: deltaY});
                    }
                }
            }
            prvTouchPosition.x = localPos.x;
            prvTouchPosition.y = localPos.y;
        }
    }

    function onMouseUp(_event)    {
        if ( scope.getEnabled() === false ) {
            return;
        }

        _event.preventDefault();
        var localPos = {};
        getLocalPosition(_event, localPos);

        var touchedUp = false;
        if (isValidLocalTouch(localPos)) {
            if (_event.button === 0 ) {
                protectedFuns.executeEventCallbacks('onTouchUp', { x: localPos.x, y: localPos.y});
                touchedUp = true;
            }
        }

        if (!touchedUp) {
            protectedFuns.executeEventCallbacks('onTouchCancel', { x: localPos.x, y: localPos.y});
        }

        if (_event.button === 0 ) {
            touchDown = false;
        }
    }

    function onMouseUpDocument(_event)  {
        if ( scope.getEnabled() === false ) {
            return;
        }

        var localPos = {};
        getLocalPosition(_event, localPos);

        if (!isValidLocalTouch(localPos)) {
            if (_event.button === 0 ) {
                touchDown = false;
                protectedFuns.executeEventCallbacks('onTouchCancel', { x: localPos.x, y: localPos.y});
            }
        }
    }

    var firstTouchMoveAfterStart = false;
    function onTouchStart(_event)   {
        if ( scope.getEnabled() === false ) {
            return;
        }

        _event.preventDefault();
        var localPos = {};
        getLocalPosition(_event, localPos);

        if (isValidLocalTouch(localPos)) {
            protectedFuns.executeEventCallbacks('onTouchDown', { x: localPos.x, y: localPos.y});

            prvTouchPosition.x = localPos.x;
            prvTouchPosition.y = localPos.y;
            touchDownTouchData = {x: localPos.x, y: localPos.y};
        }

        //debugContainer.innerHTML = 'Touch Down : ' + ' x : ' + localPos.x + ' y : ' + localPos.y;

        firstTouchMoveAfterStart = true;
        if (SmartVizX.Utils.isIOSDevice() || SmartVizX.Utils.isAndroidDevice())  {
            lastTouchMoveEvent = _event;
        }

    }

    function onTouchMove(_event)   {
        if ( scope.getEnabled() === false ) {
            return;
        }

        _event.preventDefault();
        var localPos = {};
        getLocalPosition(_event, localPos);

        if (firstTouchMoveAfterStart)   {
            prvTouchPosition.x = localPos.x;
            prvTouchPosition.y = localPos.y;
            firstTouchMoveAfterStart = false;
        }

        if (isValidLocalTouch(localPos)) {
            if (prvTouchPosition.x != localPos.x || prvTouchPosition.y != localPos.y) {
                if (prvTouchPosition.x >= 0 && prvTouchPosition.y >= 0)    {
                    var deltaX = localPos.x - prvTouchPosition.x;
                    var deltaY = localPos.y - prvTouchPosition.y;
                    //debugContainer.innerHTML = 'Touch Move : ' + ' x : ' + localPos.x + ' y : ' + localPos.y;
                    protectedFuns.executeEventCallbacks('onTouchMove', { x: localPos.x, y: localPos.y, deltaX: deltaX, deltaY: deltaY});
                }
            }
            prvTouchPosition.x = localPos.x;
            prvTouchPosition.y = localPos.y;
        }

        if (SmartVizX.Utils.isIOSDevice() || SmartVizX.Utils.isAndroidDevice())  {
            lastTouchMoveEvent = _event;
        }

        //debugContainer.innerHTML = 'Touch Move';
    }

    function onTouchEnd(_event)   {
        if ( scope.getEnabled() === false ) {
            return;
        }

        //_event.preventDefault();

        var localPos = {x:prvTouchPosition.x, y:prvTouchPosition.y};
        //getLocalPosition(_event, localPos);

        if (isValidLocalTouch(localPos)) {
            protectedFuns.executeEventCallbacks('onTouchUp', { x: localPos.x, y: localPos.y});
            var EPSILON = 10.0;
            if ( (SmartVizX.Utils.isIOSDevice() || SmartVizX.Utils.isAndroidDevice()) && lastTouchMoveEvent && touchDownTouchData && Math.abs(touchDownTouchData.x - localPos.x) < EPSILON &&  Math.abs(touchDownTouchData.y - localPos.y) < EPSILON ) {
                lastTouchMoveEvent.clientX = localPos.x;
                lastTouchMoveEvent.clientY = localPos.y;
                protectedFuns.executeEventCallbacks('onVRCanvasSClick', lastTouchMoveEvent);
            }
        }
        else {
            protectedFuns.executeEventCallbacks('onTouchCancel', { x: localPos.x, y: localPos.y});
        }

        //debugContainer.innerHTML = 'Touch END';

        touchDown = false;
        touchDownTouchData = undefined;
    }

    function onTouchCancel(_event)  {
        if ( scope.getEnabled() === false ) {
            return;
        }

        var localPos = {};
        getLocalPosition(_event, localPos);

        protectedFuns.executeEventCallbacks('onTouchCancel', { x: localPos.x, y: localPos.y});
        touchDown = false;
        touchDownTouchData = undefined;

        //debugContainer.innerHTML = 'Touch Cancel fun : ' + ' x : ' + localPos.x + ' y : ' + localPos.y;
    }

    function onTouchUpDocument(_event)  {
        if ( scope.getEnabled() === false ) {
            return;
        }

        var localPos = {};
        getLocalPosition(_event, localPos);

        if (!isValidLocalTouch(localPos)) {
            if (_event.button === 0 ) {
                touchDown = false;
                protectedFuns.executeEventCallbacks('onTouchCancel', { x: localPos.x, y: localPos.y});
                touchDownTouchData = undefined;
            }
        }

        //debugContainer.innerHTML = 'Touch UP Document : ' + ' x : ' + localPos.x + ' y : ' + localPos.y;
    }

    scope.ViVizInputHandler_updateInternal = function(_dt) {
        if (currKeyEventsType & EventFlags.Forward)  {
            protectedFuns.executeEventCallbacks('onMoveForward');
        }

        if (currKeyEventsType & EventFlags.Backward)    {
            protectedFuns.executeEventCallbacks('onMoveBackward');
        }

        if (currKeyEventsType & EventFlags.Left)    {
            protectedFuns.executeEventCallbacks('onMoveLeft');
        }

        if (currKeyEventsType & EventFlags.Right)    {
            protectedFuns.executeEventCallbacks('onMoveRight');
        }

        if (currKeyEventsType & EventFlags.LookUp)    {
            protectedFuns.executeEventCallbacks('onLookUp');
        }

        if (currKeyEventsType & EventFlags.LookDown)    {
            protectedFuns.executeEventCallbacks('onLookDown');
        }

        if (currKeyEventsType & EventFlags.LookLeft)    {
            protectedFuns.executeEventCallbacks('onLookLeft');
        }

        if (currKeyEventsType & EventFlags.LookRight)    {
            protectedFuns.executeEventCallbacks('onLookRight');
        }

        if (currKeyEventsType & EventFlags.MoveUp)    {
            protectedFuns.executeEventCallbacks('onMoveUp');
        }

        if (currKeyEventsType & EventFlags.MoveDown)    {
            protectedFuns.executeEventCallbacks('onMoveDown');
        }
    }

    function getLocalPosition(_event, _localPos)    {
        /*if (debugContainer) {
            debugContainer.innerHTML = "Getting local pos";
        }*/
        var rect = domElement.getBoundingClientRect();
        if (rect && _event.targetTouches && _event.targetTouches.length > 0)   {
            _localPos.x = _event.targetTouches[0].pageX - rect.left;
            _localPos.y = _event.targetTouches[0].pageY - rect.top;
        }
        else {
            if (_event.pageX != undefined)  {
                _localPos.x = _event.pageX - rect.left;
                _localPos.y = _event.pageY - rect.top;
            }
        }
    }

    function isValidLocalTouch(_localPos)   {
        if (isNaN(_localPos.x) || isNaN(_localPos.y)) {
            return false;
        }

        var rect = domElement.getBoundingClientRect();
        if (_localPos.x >= 0 && _localPos.y >= 0 && _localPos.x <= rect.width && _localPos.y <= rect.height)
        {
            return true;
        }
        return false;
    }

    scope.ViVizInputHandler_isDeviceMotionEnabledInternal = function()   {
        return isDeviceMotionEnabled;
    }
}

SmartVizX.ViVizInputHandler.prototype = Object.create( SmartVizX.EventHandler.prototype );
SmartVizX.ViVizInputHandler.prototype.constructor = SmartVizX.ViVizInputHandler;

SmartVizX.ViVizInputHandler.prototype.update = function(delta_time)  {
    SmartVizX.EventHandler.prototype.update.call(this, delta_time);
    this.ViVizInputHandler_updateInternal(delta_time);
}

SmartVizX.ViVizInputHandler.prototype.destroy = function() {
    SmartVizX.EventHandler.prototype.destroy.call(this);
    this.ViVizInputHandler_destroyInternal();
};

SmartVizX.ViVizInputHandler.prototype.isDeviceMotionEnabled = function()  {
    return this.ViVizInputHandler_isDeviceMotionEnabledInternal();
}
