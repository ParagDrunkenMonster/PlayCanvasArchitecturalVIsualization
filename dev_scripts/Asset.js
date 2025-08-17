'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.Asset = function(_dataBuffer, _protectedVars, _protectedFuns)   {

    var ChunkId = {
		CHUNK_ID_HEADER : 0,
		CHUNK_ID_DATA : 1,
	};

    var BDataElementType = {
        CHARACTER : 0,
        NAME : 1,
        FLOAT32 : 2,
        INT8 : 3,
        UNSIGNED_INT8 : 4,
        INT16 : 5,
        UNSIGNED_INT16 : 6,
        INT32 : 7,
        UNSIGNED_INT32 : 8,
        FIXED_2_14 : 9,
        FIXED_4_12 : 10,
        FIXED_6_10 : 11,
        FIXED_8_8 : 12,
        FIXED_10_6 : 13,
	};

    // ----------------------------------------------------------------------------
	// Header Chunck
    // Size Of File header 32 bytes = 4bytes(Int32) * 8 = 32bits(Int32) * 8
	var BFileHeaderChunk = function()  {
		this.magicNumber = 0;          // Int32
		this.chunkId = 0;              // Int32
		this.versionNumber = 0;        // Int32
		this.fileSize = 0;             // Int32
		//var unusedData[4]; //for future use //size 4 * 4
    }

    BFileHeaderChunk.size = 32;
	// ----------------------------------------------------------------------------
	// Data Chunck
	// Total chunk size is 32 bytes = 4bytes(Int32) * 8 = 32bits(Int32) * 8
    var BFileDataChunk = function() {
        this.chunkId = 0;                // Int32
        this.dataContainsSemantic = 0;   // Int32
        //var m_UnusedData[6]       // For future use //size 4 * 4
    }

    BFileDataChunk.size = 32;

    // ----------------------------------------------------------------------------
    // Data block Header
    //Each data block header is 32 bytes = 4bytes(Int32) * 8 = 32bits(Int32) * 8 when dataCount = 0
    var DataBlockHeader = function()    {
        this.dataBlockSemantic = 0;  // Int32
        this.dataElementType = 0;    // Int32
        this.dataElementSize = 0;    // Int32
        this.dataStride = 0;         // Int32
        this.dataCount = 0;          // Int32
        this.userData = [0, 0, 0];	 // can be utilized by user    // Int32 each
        this.data = {};              // size of this is from dataElementSize * dataCount
    };

    DataBlockHeader.size = 32;
    // ----------------------------------------------------------------------------
    var dataBuffer = _dataBuffer;
    var protectedVars = _protectedVars || {};
    var protectedFuns = _protectedFuns || {};

    var scope = this;

    (function()    {

        protectedVars.fileHeader = null;
    	protectedVars.dataChunk = null;
        protectedVars.assetData = null;

        _dataBuffer = undefined;
        _protectedVars = undefined;
        _protectedFuns = undefined;
    })();

    scope.Asset_destroyInternal = function()  {

        // TODO: add destroy code here
        dataBuffer = undefined;
        protectedVars.fileHeader = undefined;
    	protectedVars.dataChunk = undefined;
        protectedVars.assetData = undefined;

        protectedVars = undefined;
        protectedFuns = undefined;

        scope = undefined;
    }

    scope.Asset_getAssetInternal = function() {
        if (serializeData())    {
            var output = protectedFuns.deSerializeAsset();
            return output;
        }
        return undefined;
    }

    function serializeData() {
        protectedVars.fileHeader = new BFileHeaderChunk();
        // Size Of File header 32 bytes = 4bytes(Int32) * 8 = 32bits(Int32) * 8
        var headerDataAndDataChunkBuffer = dataBuffer.slice(0, BFileHeaderChunk.size + BFileDataChunk.size);
        var headerDataBuffer = new Int32Array(headerDataAndDataChunkBuffer, 0, 8);
        protectedVars.fileHeader.magicNumber = headerDataBuffer[0];
        protectedVars.fileHeader.chunkId = headerDataBuffer[1];
        protectedVars.fileHeader.versionNumber = headerDataBuffer[2];
        protectedVars.fileHeader.fileSize = headerDataBuffer[3];

        //printMagicNumber();
        if (protectedVars.fileHeader.fileSize != dataBuffer.byteLength)   {
            console.error('Data file has been corrupted...');
            return false;
        }
        else {
            // Load data chunk
            var dataChunkBuffer = new Int32Array(headerDataAndDataChunkBuffer, BFileDataChunk.size, 8);
            protectedVars.dataChunk = new BFileDataChunk();
            protectedVars.dataChunk.chunkId = dataChunkBuffer[0];                // Int32
            protectedVars.dataChunk.dataContainsSemantic = dataChunkBuffer[1];   // Int32

            if (protectedVars.dataChunk.chunkId == ChunkId.CHUNK_ID_DATA) {
                protectedVars.assetData = [];
                var startSize = BFileHeaderChunk.size + BFileDataChunk.size;
                var remainingData = dataBuffer.slice(BFileHeaderChunk.size + BFileDataChunk.size);
                var loadingSuccess = true;
                while( remainingData.byteLength > 0 )   {
                    var newDataBlock = new DataBlockHeader();
                    protectedVars.assetData.push(newDataBlock);
                    var currDataSize = loadFileDataBlockFromDataArray(remainingData, newDataBlock);
                    if( currDataSize >= 0)  {
                        remainingData = remainingData.slice(currDataSize);
                    }
                    else {
                        loadingSuccess = false;
                        console.error('Data file has been corrupted...');
                        break;
                    }
                }

                return loadingSuccess;
            }
            else {
                console.error('Data file has been corrupted...');
            }
        }

        return false;
    }

    function loadFileDataBlockFromDataArray(_dataArray, _oDataBlock )    {

        var headerDataBuffer = _dataArray.slice(0, DataBlockHeader.size);
        var headerData = new Int32Array(headerDataBuffer);// sizeof(int32) == 4 bytes
        _oDataBlock.dataBlockSemantic = headerData[0];
        _oDataBlock.dataElementType = headerData[1];
        _oDataBlock.dataElementSize = headerData[2];
        _oDataBlock.dataStride = headerData[3];
        _oDataBlock.dataCount = headerData[4];
        // do it in a loop, make it preety
        _oDataBlock.userData[0] = headerData[5];
        _oDataBlock.userData[1] = headerData[6];
        _oDataBlock.userData[2] = headerData[7];
        /*BDataElementType
        CHARACTER : 0,
        NAME : 1,
        FLOAT32 : 2,
        INT8 : 3,
        UNSIGNED_INT8 : 4,
        INT16 : 5,
        UNSIGNED_INT16 : 6,
        INT32 : 7,
        UNSIGNED_INT32 : 8,
        */
        var dataSize = computeDataSize(_oDataBlock);
        if( dataSize > 0 )
        {
            var sliceStart = DataBlockHeader.size;
            var sliceEnd = DataBlockHeader.size + dataSize;
            var slicedData = _dataArray.slice(sliceStart, sliceEnd);

            if (_oDataBlock.dataElementSize == 1)    {
                if (_oDataBlock.dataElementType == BDataElementType.UNSIGNED_INT8)    {
                    _oDataBlock.data = new Uint8Array(slicedData);
                }
                else {
                    _oDataBlock.data = new Int8Array(slicedData);
                }
            }
            else if (_oDataBlock.dataElementSize == 2)   {
                if (_oDataBlock.dataElementType == BDataElementType.UNSIGNED_INT16)    {
                    _oDataBlock.data = new Uint16Array(slicedData);
                }
                else if (_oDataBlock.dataElementType == BDataElementType.FIXED_2_14 ||
                        _oDataBlock.dataElementType == BDataElementType.FIXED_4_12 ||
                        _oDataBlock.dataElementType == BDataElementType.FIXED_6_10 ||
                        _oDataBlock.dataElementType == BDataElementType.FIXED_8_8 ||
                        _oDataBlock.dataElementType == BDataElementType.FIXED_10_6) {
                    _oDataBlock.data = new Int16Array(slicedData);
                }
                else {
                    _oDataBlock.data = new Int16Array(slicedData);
                }
            }
            else if (_oDataBlock.dataElementSize == 4)   {
                if (_oDataBlock.dataElementType == BDataElementType.FLOAT32 )   {
                    _oDataBlock.data = new Float32Array(slicedData);
                }
                else if (_oDataBlock.dataElementType == BDataElementType.INT32)   {
                    _oDataBlock.data = new Int32Array(slicedData);
                }
                else if (_oDataBlock.dataElementType == BDataElementType.UNSIGNED_INT32)   {
                    _oDataBlock.data = new Uint32Array(slicedData);
                }
            }

            return DataBlockHeader.size + _oDataBlock.data.byteLength;
        }

        return -1;
    }

    function computeDataSize(_dataBlock) {
        return _dataBlock.dataElementSize * _dataBlock.dataCount;
    }

    function printMagicNumber() {
        var string = '';
        var localMagicNumber = protectedVars.fileHeader.magicNumber;
        for ( var index = 0; index < 4; index ++ ) {
            var byte = localMagicNumber & 0xff;
            string += String.fromCharCode(byte);
            localMagicNumber = (localMagicNumber - byte) >> 8 ;
        }
        console.log('Magic number is : ' + string + ', value : ' + protectedVars.fileHeader.magicNumber);
    }

    protectedFuns.getNextDataBlockBySemantic = function(_semantic, _startIndex)   {
        if (_startIndex == undefined || _startIndex == null)   {
            _startIndex = 0;
        }

        var dataIndex = 0;
        var dataBlocksCount = protectedVars.assetData.length;
        for(var i = 0 ; i < dataBlocksCount ; i++ ) {
            var currDataBlock = protectedVars.assetData[i];
            if( currDataBlock.dataBlockSemantic == _semantic)   {
                if (_startIndex) {
                    if (dataIndex >= _startIndex)    {
                        return currDataBlock;
                    }
                }
                else {
                    return currDataBlock;
                }
                dataIndex++;
            }
        }

        return undefined;
    }

    protectedFuns.getFloatDataAtIndex = function(_dataBlock, _index)  {
        var data = _dataBlock.data[_index];
        if (_dataBlock.dataElementType == BDataElementType.FIXED_2_14)    {
            var powVal = 1 << 14;
            data = data / powVal;
        }
        else if (_dataBlock.dataElementType == BDataElementType.FIXED_4_12)    {
            var powVal = 1 << 12;
            data = data / powVal;
        }
        else if (_dataBlock.dataElementType == BDataElementType.FIXED_6_10)    {
            var powVal = 1 << 10;
            data = data / powVal;
        }
        else if (_dataBlock.dataElementType == BDataElementType.FIXED_8_8)    {
            var powVal = 1 << 8;
            data = data / powVal;
        }
        else if (_dataBlock.dataElementType == BDataElementType.FIXED_10_6)    {
            var powVal = 1 << 6;
            data = data / powVal;
        }

        return data;
    }

    protectedFuns.deSerializeAsset = function()   {
        console.error('Serialize asset function in "Asset" is not declared...');
        return undefined;
    }
};

SmartVizX.Asset.prototype.destroy = function()  {
    this.Asset_destroyInternal();
}

SmartVizX.Asset.prototype.getAsset = function()  {
    return this.Asset_getAssetInternal();
}
