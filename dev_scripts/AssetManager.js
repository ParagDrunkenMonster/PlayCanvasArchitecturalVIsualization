'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.AssetManager =  function(_pcApp, _assetLoader, _protectedVars, _protectedFuns)    {
    var assetLoader = _assetLoader;
    var protectedVars = _protectedVars || {};
    var protectedFuns = _protectedFuns || {};

    var scope = this;

    (function() {
        protectedVars['pcApp'] = _pcApp;
        protectedVars['loadedFileContainer'] = {};
        protectedVars['loadedFileContainer'] = {};

        _assetLoader = undefined;
        _protectedVars = undefined;
        _protectedFuns = undefined;
    })();

    scope.AssetManager_destroyInternal = function() {
        // TODO: add destroy code here
        assetLoader = undefined;
        protectedVars = undefined;
        protectedFuns = undefined;

        scope = undefined;
    }

    scope.AssetManager_loadAssetInternal = function(_sz2OrConFileURL, _isSZ2File, _assetName, _onLoaded, _onFailed, _userData) {
        protectedFuns.loadAsset(_sz2OrConFileURL, _isSZ2File, _assetName, _onLoaded, _onFailed, _userData);
    }

    protectedFuns.loadAsset = function(_sz2OrConFileURL, _isSZ2File, _assetName, _onLoaded, _onFailed, _userData) {
        if (protectedVars.loadedFileContainer == undefined || protectedVars.loadedFileContainer == null)    {
            protectedVars.loadedFileContainer == {};
        }
        var container = protectedVars.loadedFileContainer[_sz2OrConFileURL];

        if (container == undefined) {
            container = {loadedAssetList:{}, loadingAssetList:{}};
            protectedVars.loadedFileContainer[_sz2OrConFileURL] = container;
        }

        var loadedAssetList = protectedVars.loadedFileContainer[_sz2OrConFileURL].loadedAssetList;
        var loadingAssetList = protectedVars.loadedFileContainer[_sz2OrConFileURL].loadingAssetList;
        var loadedAsset = loadedAssetList[_assetName];

        if (loadedAsset) {
            _onLoaded(loadedAsset, _assetName, _userData);
        }
        else {
            var loadingAssetData = loadingAssetList[_assetName];
            var returnData = {onLoaded:_onLoaded, onFailed:_onFailed, userData:_userData};
            if (loadingAssetData)    {
                loadingAssetData.returnData.push(returnData);
            }
            else {
                var newAssetDataData = {};
                newAssetDataData.assetName = _assetName;
                newAssetDataData.assetType = protectedFuns.getAssetType(_assetName);
                newAssetDataData.returnData = [];
                newAssetDataData.returnData.push(returnData);
                loadingAssetList[_assetName] = newAssetDataData;

                assetLoader.loadFile(_sz2OrConFileURL, _isSZ2File, _assetName, newAssetDataData.assetType, onAssetLoadedFromContainer, onAssetLoadFailedFromContainer, _userData);
            }
        }
    }

    protectedFuns.deSerializeAsset = function(_asset, _bundleURL, _file)  {
        console.error('Serialize asset in "AssetManager" function is not declared...');
    }

    protectedFuns.getAssetType = function(_assetName) {
        console.error('"getAssetType" function is not defined...');
        return SmartVizX.HttpFileLoader.FileType.BINARY;
    }

    function onAssetLoadedFromContainer(_res, _contURL, _fName, _usrData)   {
        if (protectedFuns && protectedVars.loadedFileContainer) {
            var loadedAssetList = protectedVars.loadedFileContainer[_contURL].loadedAssetList;
            var loadingAssetList = protectedVars.loadedFileContainer[_contURL].loadingAssetList;
            var assetData = loadingAssetList[_fName];

            var output = protectedFuns.deSerializeAsset(_res, _contURL, _fName);
            if (output && assetData) {
                loadedAssetList[_fName] = output;
                if (assetData.returnData) {
                    for (var i = 0; i < assetData.returnData.length; i++) {
                        assetData.returnData[i].onLoaded(output, _contURL, _fName, assetData.returnData[i].userData);
                    }
                }
                loadingAssetList[_fName] = undefined;
                delete loadingAssetList[_fName];
            }
            else {
                onAssetLoadFailedFromContainer('Can not serialize asset "' + _fName + '" in "' + _contURL + '"', _contURL, _fName, _usrData);
            }
        }
    }

    function onAssetLoadFailedFromContainer(_err, _contURL, _fName, _usrData)   {
        if (protectedFuns && protectedVars.loadedFileContainer) {
            var loadedAssetList = protectedVars.loadedFileContainer[_contURL].loadedAssetList;
            var loadingAssetList = protectedVars.loadedFileContainer[_contURL].loadingAssetList;

            var assetData = loadingAssetList[_fName];
            if (assetData)  {
                if (assetData.returnData) {
                    for (var i = 0; i < assetData.returnData.length; i++) {
                        assetData.returnData[i].onFailed(_err, _contURL, _fName, assetData.returnData[i].userData);
                    }
                }

                loadingAssetList[_fName] = undefined;
                delete loadingAssetList[_fName];
            }
            else {
                console.log('Unknown error occured while loading asset "' + _fName + '" in "' + _contURL + '"');
            }
        }
    }
};

SmartVizX.AssetManager.prototype.destroy = function()  {
    this.AssetManager_destroyInternal();
}

SmartVizX.AssetManager.prototype.loadAsset = function(_sz2OrConFileURL, _isSZ2File, _assetName, _onLoaded, _onFailed, _userData) {
    this.AssetManager_loadAssetInternal(_sz2OrConFileURL, _isSZ2File, _assetName, _onLoaded, _onFailed, _userData);
}
