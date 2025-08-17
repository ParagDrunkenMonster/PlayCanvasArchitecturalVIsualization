'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.Decompressor =  function(_fileURL, _onLoaded, _onError, _userData)    {
    var fileURL = _fileURL;
    var onLoaded = _onLoaded;
    var onError = _onError;
    var userData = _userData;
    var httpLoader;
    var uint8Data;
    var loaded = false;
    var scope = this;

    (function() {
        loaded = false;
        _fileURL = undefined;
        _onLoaded = undefined;
        _onError = undefined;
        _userData = undefined;
    })();

    scope.Decompressor_destroyInternal = function() {
        if (httpLoader) {
            httpLoader.destroy();
        }
        LZMA.clear();
        fileURL = undefined;
        onLoaded = undefined;
        onError = undefined;
        httpLoader = undefined;
        uint8Data = undefined;
        scope = undefined;
    }

    scope.Decompressor_loadFileInternal = function()  {
        if (httpLoader == undefined || httpLoader == null) {
            httpLoader = new SmartVizX.HttpFileLoader(fileURL, function(_data)   {
                uint8Data = new Uint8Array(_data);
                _data = undefined;
                if (uint8Data)  {
                    startDecompressing(uint8Data);
                }

            }, function(_url, _err, _usrData)   {
                if (onError)   {
                    onError(_url, _err, userData);
                }
            }, SmartVizX.HttpFileLoader.FileType.BINARY);

            httpLoader.loadFile();
        }
    }

    function startDecompressing(_uint8Data) {
        SmartVizX.Decompressor.DecompressQueue.DecompressNext({data:_uint8Data, onLoad:onLoaded, onFailed:onError, fileURL: fileURL, userData: userData});
    }
};

SmartVizX.Decompressor.prototype.destroy = function()  {
    return this.Decompressor_destroyInternal();
}

SmartVizX.Decompressor.prototype.loadFile = function()  {
    return this.Decompressor_loadFileInternal();
}

SmartVizX.Decompressor.DecompressQueue = (function()  {
    var progress = false;
    var queue = [];
    var checkInterval = -1;

    function decompress(_decompressData)   {
        if (_decompressData && _decompressData.data)    {
            queue.push(_decompressData);
        }

        if (!progress)  {
            moveToNext();
        }
    }

    function moveToNext()  {
        if (!progress && queue.length > 0)  {
            if (checkInterval == -1)    {
                checkInterval = setInterval(update, 100);
            }
            progress = true;

            var data = queue[0].data;
            var onLoad = queue[0].onLoad;
            var onError = queue[0].onFailed;
            var fileURL = queue[0].fileURL;
            var userData = queue[0].userData;

            try {
                LZMA.decompress(data, function(_res)   {
                    if (onLoad)   {
                        var resultUint8 = new Uint8Array(_res);
                        onLoad(resultUint8.buffer, fileURL, userData);
                    }
                    _res = undefined;
                    progress = false;
                    LZMA.clear();
                    queue.splice(0, 1);
                }, function()   {
                    // progress..
                }, function()   {
                    if (onError)   {
                        onError(_fileURL, 'Unable to decompress "' + _fileURL + '"...', userData);
                    }
                    progress = false;
                    LZMA.clear();
                    queue.splice(0, 1);
                });
            }
            catch(_err)	{
                if (onError)   {
                    onError(_fileURL, _err, userData);
                }
                progress = false;
                LZMA.clear();
                queue.splice(0, 1);
            }
        }
    }

    function update()   {
        if (progress == false)  {
            moveToNext();
        }

        if (queue.length == 0)  {
            clearInterval(checkInterval);
            checkInterval = -1;
        }
    }

    return {
        DecompressNext: decompress
    }
})();
