'use strict';

if (SmartVizX === undefined)
    var SmartVizX = {};

SmartVizX.Settings.handleDebugEvents = true;
SmartVizX.Settings.showDebugPath = true;
SmartVizX.Settings.showDebugCollision = true;
SmartVizX.Settings.enableDebugRays = true;
SmartVizX.Settings.debugRayColor = null;

SmartVizX.Settings.debugMeshPool = null;
SmartVizX.Settings.debugPathConeMaterial = null;
SmartVizX.Settings.debugPathFollowerMaterial;
SmartVizX.Settings.PathLineColor;
SmartVizX.Settings.DebugCollisionColor;
SmartVizX.Settings.DebugCollisionBoundColor;
SmartVizX.Settings.raycastInDebugCameraWithLastMainCameraRay = false;
SmartVizX.Settings.enableRaycastintInDebugCamera = false;

SmartVizX.Settings.initDebugSettingsItems = function()  {
    SmartVizX.Settings.PathLineColor = new pc.Color(0.0, 0.0, 1.0, 1.0);
    SmartVizX.Settings.DebugCollisionColor = new pc.Color(1.0, 0.0, 0.0, 1.0);
    SmartVizX.Settings.DebugCollisionBoundColor = new pc.Color(1.0, 1.0, 0.0, 1.0);
    SmartVizX.Settings.debugPathConeMaterial = new pc.StandardMaterial();
    SmartVizX.Settings.debugPathConeMaterial.diffuse.set(0.0, 0.0, 1.0, 1.0);

    SmartVizX.Settings.debugPathFollowerMaterial = new pc.StandardMaterial();
    SmartVizX.Settings.debugPathFollowerMaterial.diffuse.set(1.0, 0.0, 0.0, 1.0);

    SmartVizX.Settings.debugRayColor = new pc.Color(0.0, 1.0, 0.0, 1.0);;
}

SmartVizX.Settings.drawDebugLine = function(_points, _color, _isLineStrip)   {
    var points = _points;
    if (_isLineStrip)   {
        points = [];
        for (var i = 0; i < _points.length - 1; i++)    {
            points.push(_points[i]);
            points.push(_points[i + 1]);
        }
    }
    var colors = [];
    for (var i = 0; i < points.length; i++)   {
        colors.push(_color);
    }
    SmartVizX.Settings.pcApp.renderLines(points, colors);
}

SmartVizX.Settings.drawDebugBox = function(_halfSize, _offset, _transform, _color)   {

    var frontBottomLeft = (_transform.transformPoint(new pc.Vec3(-_halfSize.x, -_halfSize.y, -_halfSize.z))).add(_offset);
    var frontTopLeft = (_transform.transformPoint(new pc.Vec3(-_halfSize.x,  _halfSize.y, -_halfSize.z))).add(_offset);
    var frontTopRight = (_transform.transformPoint(new pc.Vec3( _halfSize.x,  _halfSize.y, -_halfSize.z))).add(_offset);
    var frontBottomRight = (_transform.transformPoint(new pc.Vec3( _halfSize.x,  -_halfSize.y, -_halfSize.z))).add(_offset);

    var backBottomLeft = (_transform.transformPoint(new pc.Vec3(-_halfSize.x, -_halfSize.y,  _halfSize.z))).add(_offset);
    var backTopLeft = (_transform.transformPoint(new pc.Vec3(-_halfSize.x,  _halfSize.y,  _halfSize.z))).add(_offset);
    var backTopRight = (_transform.transformPoint(new pc.Vec3( _halfSize.x,  _halfSize.y,  _halfSize.z))).add(_offset);
    var backBottomRight = (_transform.transformPoint(new pc.Vec3( _halfSize.x,  -_halfSize.y,  _halfSize.z))).add(_offset);

    var positions = [frontBottomLeft, frontTopLeft, frontTopLeft, frontTopRight, frontTopRight, frontBottomRight, frontBottomRight, frontBottomLeft,
                     backBottomLeft, backTopLeft, backTopLeft, backTopRight, backTopRight, backBottomRight, backBottomRight, backBottomLeft,
                     frontBottomLeft, backBottomLeft, frontTopLeft, backTopLeft,  frontTopRight, backTopRight, frontBottomRight, backBottomRight];

     var colors = [];
     for (var i = 0; i < positions.length; i++)   {
         colors.push(_color);
     }

    SmartVizX.Settings.pcApp.renderLines(positions, colors);
}

SmartVizX.Settings.SelectSceneRayData = null; // for debugging purpose

SmartVizX.Settings.storedDebugLine = {};

SmartVizX.Settings.addStoredDebugLine = function(_name, _positions, _color, _lineStrip)    {
    SmartVizX.Settings.storedDebugLine[_name] = {positions:_positions, color:_color, lineStrip:_lineStrip};
}

SmartVizX.Settings.removeStoredDebugLine = function(_name)    {
    delete SmartVizX.Settings.storedDebugLine[_name];
}

SmartVizX.Settings.drawStoredDebugLine = function(_name)    {
    for (var k in SmartVizX.Settings.storedDebugLine )    {
        if (typeof SmartVizX.Settings.storedDebugLine[k] !== 'function') {
            SmartVizX.Settings.drawDebugLine(SmartVizX.Settings.storedDebugLine[k].positions, SmartVizX.Settings.storedDebugLine[k].color, SmartVizX.Settings.storedDebugLine[k].lineStrip);
        }
    }
}

SmartVizX.Settings.drawDebugBound = function(_pcBound, _color)  {
    var min = _pcBound.getMin(), max = _pcBound.getMax();
    var center = min.clone();
    center.add(max);
    center.scale(0.5);

    var halfExtent = max.clone();
    halfExtent.sub(min);
    halfExtent.scale(0.5);
    SmartVizX.Settings.drawDebugBox(halfExtent, center, pc.Quat.IDENTITY, _color);
}
