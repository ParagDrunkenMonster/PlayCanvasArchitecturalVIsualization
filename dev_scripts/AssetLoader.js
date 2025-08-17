'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.AssetLoader =  function()    {

    var allSz2Assets = {};
    var allSz2AssetsQueue = [];

    var scope = this;

    (function() {

    })();

    scope.AssetLoader_destroyInternal = function() {
        if (allSz2Assets)   {
            for (var k in allSz2Assets)   {
                if (allSz2Assets[k] && typeof(allSz2Assets[k]) !== 'function') {
                    allSz2Assets[k].destroy();
                    allSz2Assets[k] = undefined;
                }
            }
        }
        allSz2Assets = undefined;
        allSz2AssetsQueue = undefined;
        scope = undefined;
    }

    scope.AssetLoader_loadFileInternal = function(_sz2OrConFileURL, _isSZ2File, _fileNameInContainer, _fileType, _onLoaded, _onLoadFailed, _userData)    {
        if (allSz2Assets[_sz2OrConFileURL] == undefined || allSz2Assets[_sz2OrConFileURL] == null)    {
            allSz2Assets[_sz2OrConFileURL] = new SmartVizX.FileContainer(_sz2OrConFileURL, _isSZ2File);
            allSz2AssetsQueue.push(allSz2Assets[_sz2OrConFileURL]);

            allSz2AssetsQueue[allSz2AssetsQueue.length - 1].load();
        }

        allSz2Assets[_sz2OrConFileURL].loadFile(_fileNameInContainer, _fileType, _onLoaded, _onLoadFailed, _userData);
    }

    scope.AssetLoader_updateInternal = function()   {
        if (allSz2AssetsQueue && allSz2AssetsQueue.length > 0)  {
            if (allSz2AssetsQueue[0].containerLoaded()) {
                allSz2AssetsQueue.splice(0, 1);
            }
        }
    }

    scope.AssetLoader_getCurrentlyLoadingFilesInternal = function()  {
        var allFileDatas = [];
        for (var k in allSz2Assets)   {
            if (allSz2Assets[k] && typeof(allSz2Assets[k]) !== 'function') {
                var currFileDatas = allSz2Assets[k].getCurrentlyLoadingFiles();
                allFileDatas = allFileDatas.concat(currFileDatas);
            }
        }

        return allFileDatas;
    }
};

SmartVizX.AssetLoader.prototype.destroy = function()  {
    return this.AssetLoader_destroyInternal();
}

/**
 * Converts an array buffer to a string
 * @private
 * @param {String} _szFileURL The file url for sz file
 */
SmartVizX.AssetLoader.prototype.loadFile = function(_sz2OrConFileURL, _isSZ2File, _fileNameInContainer, _fileType, _onLoaded, _onLoadFailed, _userData)  {
    return this.AssetLoader_loadFileInternal(_sz2OrConFileURL, _isSZ2File, _fileNameInContainer, _fileType, _onLoaded, _onLoadFailed, _userData);
}

SmartVizX.AssetLoader.prototype.update = function()  {
    return this.AssetLoader_updateInternal();
}

SmartVizX.AssetLoader.prototype.getCurrentlyLoadingFiles = function()   {
    return this.AssetLoader_getCurrentlyLoadingFilesInternal();
}
