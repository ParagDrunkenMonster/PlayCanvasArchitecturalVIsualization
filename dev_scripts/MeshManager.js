'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.MeshManager =  function(_pcApp, _assetLoader)    {
    var protectedVars = {};
    var protectedFuns = {};
    SmartVizX.AssetManager.call(this, _pcApp, _assetLoader, protectedVars, protectedFuns, SmartVizX.HttpFileLoader.FileType.BINARY);

    var scope = this;

    (function() {

        _assetLoader = undefined;
    })();

    scope.MeshManager_destroyInternal = function() {
        // TODO: add destroy code here
        protectedVars = undefined;
        protectedFuns = undefined;
        scope = undefined;
    }

    protectedFuns.deSerializeAsset = function(_assetBuffer, _bundleURL, _file)  {
        var geometryAsset = new SmartVizX.GeometryAsset(protectedVars.pcApp, _assetBuffer);
        var newAsset = geometryAsset.getAsset();
        geometryAsset.destroy();
        geometryAsset = undefined;
        return newAsset;
    }

    protectedFuns.getAssetType = function(_assetName) {
        return SmartVizX.HttpFileLoader.FileType.BINARY;
    }
};

SmartVizX.MeshManager.prototype = Object.create( SmartVizX.AssetManager.prototype );
SmartVizX.MeshManager.prototype.constructor = SmartVizX.MeshManager;

SmartVizX.MeshManager.prototype.destroy = function()  {
    SmartVizX.AssetManager.prototype.destroy.call(this);
    this.MeshManager_destroyInternal();
}
