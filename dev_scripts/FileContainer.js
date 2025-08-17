'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.FileContainer = function(_fileURL, _isSz2File, _onBundleLoaded, _onBundleLoadFailed, _userData)   {
    var containerURL = _fileURL;
    var isSZ2File = _isSz2File;
    var onBundleLoaded = _onBundleLoaded;
    var onBundleLoadFailed = _onBundleLoadFailed;
    var userData = _userData;
    var fileLoader;
    var loaded = false;
    var fileHeader;
    var allFileData = {};
    var fileToLoad = {};
    var allFiles = [];

    var scope = this;

    (function() {
        loaded = false;
        _fileURL = undefined;
        _isSz2File = undefined;
    })();

    scope.FileContainer_destroyInternal = function()    {
        if (fileLoader) {
            fileLoader.destroy();
            fileLoader = undefined;
        }
        containerURL = undefined;
        loaded = false;
        allFileData = undefined;
        fileToLoad = undefined;
        isSZ2File = false;
        allFiles = undefined;
    }

    scope.FileContainer_loadInternal = function()   {
        if (!loaded && (fileLoader == null || fileLoader == undefined))  {
            if (isSZ2File)  {
                fileLoader = new SmartVizX.Decompressor(containerURL, onLoaded, onLoadError);
                fileLoader.loadFile();
            }
            else {
                fileLoader = new SmartVizX.HttpFileLoader(containerURL, onLoaded, onLoadError, SmartVizX.HttpFileLoader.FileType.BINARY);
                fileLoader.loadFile();
            }
        }
    }

    scope.FileContainer_loadFileInternal = function(_fileName, _fileType, _onFileLoaded, _onFileLoadFailed, _userData)   {
        if (_fileName == undefined || _fileType == undefined || _fileName == null || _fileType == null) {
            if (_onFileLoadFailed)  {
                _onFileLoadFailed("Unknown file type", _fileName, _userData);
            }
            return;
        }

        var fileTypeStr = SmartVizX.HttpFileLoader.getFileTypeStr(_fileType);
        if (loaded) {
            //TODO : Not tested yet
            /*if (fileData.loadedData && fileData.loadedData[fileTypeStr])    {
                if (_onFileLoaded)  {
                    _onFileLoaded(fileData.loadedData[fileTypeStr], _fileName, _userData);
                }
                else {*/
                    var fileNameData = {fileName:_fileName, onLoadData:{}};
                    fileNameData.onLoadData[fileTypeStr] = [{fileType: _fileType, onLoad: _onFileLoaded, onLoadFailed: _onFileLoadFailed, userData: _userData}];
                    loadFileAsynchronous(fileNameData);
                /*}
            }
            else {
                fileToLoad[_fileName].onLoadData[fileTypeStr] = {fileType: _fileType, onLoad: _onFileLoaded, onLoadFailed: _onFileLoadFailed, userData: _userData}
            }*/
        }
        else {
            var fileNameData = fileToLoad[_fileName];
            if (fileNameData)   {
                if (fileToLoad[_fileName].onLoadData[fileTypeStr])    {
                    fileToLoad[_fileName].onLoadData[fileTypeStr].push({fileType: _fileType, onLoad: _onFileLoaded, onLoadFailed: _onFileLoadFailed, userData: _userData});
                }
                else {
                    fileToLoad[_fileName].onLoadData[fileTypeStr] = {fileType: _fileType, onLoad: _onFileLoaded, onLoadFailed: _onFileLoadFailed, userData: _userData}
                }
            }
            else {
                fileToLoad[_fileName] = {fileName:_fileName, onLoadData:{}};
                fileToLoad[_fileName].onLoadData[fileTypeStr] = [{fileType: _fileType, onLoad: _onFileLoaded, onLoadFailed: _onFileLoadFailed, userData: _userData}];
            }
        }
    }

    function loadFileAsynchronous(fileNameData) {
        var found = false;
        if (fileNameData && allFileData && fileNameData.fileName)    {
            var fileData = allFileData[fileNameData.fileName];
            if (fileData && fileData.fileData)   {
                if (fileNameData.onLoadData)    {
                    for (var k in fileNameData.onLoadData){
                        if (fileNameData.onLoadData[k] && typeof(fileNameData.onLoadData[k]) !== 'function') {
                            var fileType = SmartVizX.HttpFileLoader.getFileTypeFromStr(k);
                            var currOnLoadData = fileNameData.onLoadData[k];
                            if (fileType === SmartVizX.HttpFileLoader.FileType.XML || fileType === SmartVizX.HttpFileLoader.FileType.JSON || fileType === SmartVizX.HttpFileLoader.FileType.TEXT)   {
                                found = true;
                                arrayBufferToFormattedData(fileData.fileName, fileData.fileData, fileType, function(_res)  {
                                        for (var i = 0; i < currOnLoadData.length; i++)    {
                                            var fileType = currOnLoadData[i].fileType;
                                            var onLoadFun = currOnLoadData[i].onLoad;
                                            var onLoadErrorFun = currOnLoadData[i].onLoadFailed;
                                            var usrData = currOnLoadData[i].userData;

                                            if (onLoadFun)  {
                                                onLoadFun(_res, containerURL, fileData.fileName, usrData);
                                            }
                                            currOnLoadData[i] = undefined;
                                        }
                                    }, function(_err)   {
                                        for (var i = 0; i < currOnLoadData.length; i++)    {
                                            var onLoadErrorFun = currOnLoadData[i].onLoadFailed;
                                            var usrData = currOnLoadData[i].userData;

                                            if (onLoadErrorFun)  {
                                                onLoadErrorFun(_err, containerURL, fileData.fileName, usrData);
                                            }
                                            currOnLoadData[i] = undefined;
                                        }
                                    });
                            }
                            else {
                                for (var i = 0; i < currOnLoadData.length; i++)    {
                                    var fileType = currOnLoadData[i].fileType;
                                    var onLoadFun = currOnLoadData[i].onLoad;
                                    var onLoadErrorFun = currOnLoadData[i].onLoadFailed;
                                    var usrData = currOnLoadData[i].userData;
                                    found = true;
                                    if (onLoadFun)  {
                                        onLoadFun(fileData.fileData.buffer, containerURL, fileData.fileName, usrData);
                                    }
                                    currOnLoadData[i] = undefined;
                                }
                            }
                        }
                    }
                }
            }

            if (found === false)    {
                if (fileNameData.onLoadData)    {
                    for (var k in fileNameData.onLoadData){
                        if (fileNameData.onLoadData[k] && typeof(fileNameData.onLoadData[k]) !== 'function') {
                            for (var i = 0; i < fileNameData.onLoadData[k].length; i++)    {
                                if (fileNameData.onLoadData[k][i].onLoadFailed)  {
                                    var err = 'Can not find file "' + fileNameData.fileName + '" in "' + containerURL + '"';
                                    console.log(err);
                                    fileNameData.onLoadData[k][i].onLoadFailed(err, containerURL, fileNameData.fileName, fileNameData.onLoadData[k][i].userData);
                                    fileNameData.onLoadData[k][i] = undefined;
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    function onLoaded(_dataArray, _fileURL, _userData)    {
        if (_dataArray && allFileData)  {
            /*struct fileHeader   {
                UInt32 magicNumber;
                UInt32 version = 1;
                UInt32 fileSize;
                UInt32[] unusedData = new UInt32[5] { 0, 0, 0, 0, 0};
            }*/
            var headerSizeByte = 32;
            var headerDataBuffer = new Uint32Array(_dataArray,0, headerSizeByte/4);
            fileHeader = {};
            fileHeader.magicNumber = headerDataBuffer[0];
            fileHeader.version = headerDataBuffer[1];
            fileHeader.fileSize = headerDataBuffer[2];
            fileHeader.unusedData = [];
            for (var i = 0; i < 5; i++) {
                fileHeader.unusedData.push(headerDataBuffer[3 + i]);
            }

            allFileData = {};
            allFiles = [];
            var startByte = headerSizeByte;
            while ((_dataArray.byteLength - startByte) > 0)   {
                /*struct FileData {
                    UInt32 fileNameSize;
                    byte[] fileNameData;
                    UInt32 fileSize;
                    byte[] fileByteData;
                }*/

                var fileData = {};
                var first8BytesBuffer = _dataArray.slice(startByte, startByte + 8);
                var fileNameSizeData = new Uint32Array(first8BytesBuffer, 0, 2);
                var fileNameSize = fileNameSizeData[0];
                var fileSize = fileNameSizeData[1];

                var fileNameBuffer = _dataArray.slice(startByte + 8, startByte + 8 + fileNameSize);
                var fileNameData = new Uint8Array(fileNameBuffer);//UInt32 is 4 bytes
                fileData.fileName = SmartVizX.Utils.getStringFromInt8Array(fileNameData);

                var fileDataBuffer = _dataArray.slice(startByte + 8 + fileNameSize, startByte + 8 + fileNameSize + fileSize);
                fileData.fileData = new Uint8Array(fileDataBuffer);//UInt32 is 4 bytes

                allFileData[fileData.fileName] = fileData;
                allFiles.push(fileData.fileName);

                startByte += (8 + fileNameSize + fileSize);
            }
        }

        loaded = true;

        for (var k in fileToLoad){
            if (typeof(fileToLoad[k]) !== 'function') {
                loadFileAsynchronous(fileToLoad[k]);
            }
        }

        fileLoader.destroy();
        fileLoader = undefined;
        fileToLoad = {};

        if (onBundleLoaded) {
            onBundleLoaded(allFiles, containerURL, userData);
        }

        onBundleLoaded = undefined;
        onBundleLoadFailed = undefined;
        userData = undefined;
    }

    function onLoadError(_fileURL, _error, _userData)   {
        for (var k in fileToLoad)   {
            if (typeof(fileToLoad[k]) !== 'function') {
                var fileNameData = fileToLoad[k];
                if (fileNameData && fileNameData.fileName)    {
                    if (fileNameData.onLoadData)    {
                        for (var k in fileNameData.onLoadData){
                            if (typeof(fileNameData.onLoadData[k] && fileNameData.onLoadData[k]) !== 'function') {
                                for (var i = 0; i < fileNameData.onLoadData[k].length; i++)    {
                                    if (fileNameData.onLoadData[k][i].onLoadFailed)  {
                                        fileNameData.onLoadData[k][i].onLoadFailed('Can not find file "' + _fileURL + '"', containerURL, _fileURL, fileNameData.onLoadData[k][i].userData);
                                        fileNameData.onLoadData[k][i] = undefined;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        loaded = true;
        fileLoader.destroy();
        fileToLoad = {};
        fileLoader = undefined;

        if (onBundleLoadFailed) {
            onBundleLoadFailed(_error, containerURL, userData);
        }

        onBundleLoaded = undefined;
        onBundleLoadFailed = undefined;
        userData = undefined;
    }

    /**
     * Converts an array buffer to a string
     * @private
     * @param {String} _fileName The filename it is loading
     * @param {ArrayBuffer} _buf The buffer to convert
     * @param {Function} _callback The function to call when conversion is complete
     * @param {Function} _errCallback The function to call when error occurs
     * @param {SmartVizX.HttpFileLoader.FileType} _fileType Tye type of the file
     */
    function arrayBufferToFormattedData(_fileName, _buf, _fileType, _callback, _errCallback) {
        var bb = new Blob([_buf]);
        var f = new FileReader();
        f.onload = function(e) {
            if (_fileType === SmartVizX.HttpFileLoader.FileType.XML)    {
                if (_callback)  {
                    var xmlData = parseXML(e.target.result);
                    _callback(xmlData);
                }
            }
            else if (_fileType === SmartVizX.HttpFileLoader.FileType.TEXT)    {
                if (_callback)
                    _callback(e.target.result);
            }
            else {
                var jsonRoot;
                try {
                    jsonRoot = JSON.parse(e.target.result);
                    if (_callback)
                        _callback(jsonRoot);
                } catch (e) {
                    if (_errCallback)
                        _errCallback(e.message + ' in file "' + _fileName + '" in container "' + containerURL + '"');
                }
            }
            this.onload = undefined;
        };
        f.readAsText(bb);
    }

    function parseXML(val) {
        var xmlDoc;
        if (document.implementation && document.implementation.createDocument) {
            xmlDoc = new DOMParser().parseFromString(val, 'text/xml');
        }
        else if (window.ActiveXObject) {
            xmlDoc = new ActiveXObject("Microsoft.XMLDOM");
            xmlDoc.loadXML(val);
        }
        else
        {
            alert("Your browser can't handle this script");
            return null;
        }
        return xmlDoc;
    }

    scope.FileContainer_containerLoadedInternal = function()    {
        return loaded;
    }

    scope.FileContainer_getContainerURLInternal = function()    {
        return containerURL;
    }

    scope.FileContainer_getFilesListInternal = function()   {
        return allFiles;
    }

    scope.FileContainer_getCurrentlyLoadingFilesInternal = function()   {
        var allFileDatas = [];
        for (var k in fileToLoad)   {
            if (fileToLoad[k] && typeof(fileToLoad[k]) !== 'function') {
                allFileDatas.push(fileToLoad[k]);
            }
        }
        return allFileDatas;
    }
}

SmartVizX.FileContainer.prototype.destroy = function()    {
    this.FileContainer_destroyInternal();
}

SmartVizX.FileContainer.prototype.load = function()    {
    this.FileContainer_loadInternal();
}

SmartVizX.FileContainer.prototype.loadFile = function(_fileName, _fileType, _onFileLoaded, _onFileLoadFailed, _userData)    {
    this.FileContainer_loadFileInternal(_fileName, _fileType, _onFileLoaded, _onFileLoadFailed, _userData);
}

SmartVizX.FileContainer.prototype.containerLoaded = function()    {
    return this.FileContainer_containerLoadedInternal();
}

SmartVizX.FileContainer.prototype.getContainerURL = function()    {
    return this.FileContainer_getContainerURLInternal();
}

SmartVizX.FileContainer.prototype.getFilesList = function()    {
    return this.FileContainer_getFilesListInternal();
}

SmartVizX.FileContainer.prototype.getCurrentlyLoadingFiles = function()    {
    return this.FileContainer_getCurrentlyLoadingFilesInternal();
}
