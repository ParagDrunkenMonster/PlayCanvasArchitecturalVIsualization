'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.DebugMeshPool = function(_root)   {
    var debugMeshList = [];
    var root = _root;

    var scope = this;

    scope.addDebugMesh = function(_mesh) {
        debugMeshList.push(_mesh);
        root.addChild(_mesh);
    }

    scope.removeDebugMesh = function(_mesh)   {
        var index = debugMeshList.indexOf(_mesh);
        if (index >= 0) {
            debugMeshList.splice(index, 1);
            root.removeChild(_mesh);
        }
    }
}
