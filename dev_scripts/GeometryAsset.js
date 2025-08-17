'use strict';

if (SmartVizX === undefined)
  var SmartVizX = {};

SmartVizX.GeometryAsset = function(_pcApp, _dataBuffer)   {
    var protectedVars = {};
    var protectedFuns = {};
    SmartVizX.Asset.call(this, _dataBuffer, protectedVars, protectedFuns);

    var GBSemantic = {
		None : 0,
		MESHNAME : 1,
		POSITION : 2,
		NORMAL : 3,
		TANGENT : 4,
		BINORMAL : 5,
		TEXCOORD0 : 6,
		TEXCOORD1 : 7,
		TEXCOORD2 : 8,
		TEXCOORD3 : 9,
		TEXCOORD4 : 10,
		TEXCOORD5 : 11,
		TEXCOORD6 : 12,
		COLOR0 : 13,
		COLOR1 : 14,
		COLOR2 : 15,
		COLOR3 : 16,
		COLOR4 : 17,
		COLOR5 : 18,
		COLOR6 : 19,
		INDICES : 20,
		SKELETONNAME : 21,
		BONES : 22,
		BONEWEIGHTS : 23,
		BONEINFLUENCECOUNTINDICES : 24,
		WEIGHTINDICES : 25,
		BONEINDICES : 26,
		INVBINDMATRIX : 27,
		BINDSHAPEMATRIX : 28,
        REFERENCE : 29
	};

    var pcApp = _pcApp;

    var scope = this;

    (function()    {
        _pcApp = undefined;
        _dataBuffer = undefined;
    })();

    scope.GeometryAsset_destroyInternal = function()  {

        // TODO: add destroy code here
        protectedVars = undefined;
        protectedFuns = undefined;

        scope = undefined;
    }

    protectedFuns.deSerializeAsset = function()   {
        return loadGeometryData();
    }

    function loadGeometryData() {
        var meshNameData = protectedFuns.getNextDataBlockBySemantic(GBSemantic.MESHNAME);
        var meshName = SmartVizX.Utils.getStringFromInt8Array(meshNameData.data);
        var referenceData = protectedFuns.getNextDataBlockBySemantic(GBSemantic.REFERENCE);
        var vertexBufferData = protectedFuns.getNextDataBlockBySemantic(GBSemantic.POSITION);
        var indicesData = protectedFuns.getNextDataBlockBySemantic(GBSemantic.INDICES);
        var uvCoords0 = protectedFuns.getNextDataBlockBySemantic(GBSemantic.TEXCOORD0);
        var uvCoords1 = protectedFuns.getNextDataBlockBySemantic(GBSemantic.TEXCOORD1);

        if (meshNameData == undefined)  {
            console.error('Meshname data for mesh is not found...');
            return undefined;
        }

        if (vertexBufferData == undefined || indicesData == undefined)  {
            console.error('Vertex data not found...');
            return undefined;
        }

        if (vertexBufferData.dataStride != 3 && vertexBufferData.dataStride != 4)   {
            console.error('Vertex data stride has to be 3 or 4...');
            return undefined;
        }

        if (referenceData)  {
            console.warn('Reference is not supported yet...');
        }

        var verticesCount = vertexBufferData.data.length/vertexBufferData.dataStride;
        var vartexBufferData = {vertexData:{data:[], stride:vertexBufferData.dataStride}};
        var vertices = vartexBufferData.vertexData.data;

        var index = 0;
        for (var i = 0; i < verticesCount; i++) {
            if (vertexBufferData.dataStride == 3)  {
                var dataX = protectedFuns.getFloatDataAtIndex(vertexBufferData, index++);
                var dataY = protectedFuns.getFloatDataAtIndex(vertexBufferData, index++);
                var dataZ = protectedFuns.getFloatDataAtIndex(vertexBufferData, index++);
                vertices.push(dataX);   vertices.push(dataY);   vertices.push(dataZ);
            }
            else if (vertexBufferData.dataStride == 4)  {
                var dataX = protectedFuns.getFloatDataAtIndex(vertexBufferData, index++);
                var dataY = protectedFuns.getFloatDataAtIndex(vertexBufferData, index++);
                var dataZ = protectedFuns.getFloatDataAtIndex(vertexBufferData, index++);
                var dataW = protectedFuns.getFloatDataAtIndex(vertexBufferData, index++);
                vertices.push(dataX);   vertices.push(dataY);   vertices.push(dataZ);   vertices.push(dataW);
            }
        }

        if (uvCoords0)  {
            var uvs = loadUV(uvCoords0);
            if (uvs)    {
                vartexBufferData.uv1Data = {data:uvs, stride:2};
            }
        }

        if (uvCoords1)  {
            var uvs = loadUV(uvCoords1);
            if (uvs)    {
                vartexBufferData.uv2Data = {data:uvs, stride:2};
            }
        }

        // PlayCanvas doesn't support SubMesh, need to create multiple meshes for eash submesh
        var allMeshes = [];

        var startIndex = 0;
        var vertices = [];
        var indices = [];
        while (indicesData) {
            if (indicesData.dataStride == 1)    {
                var indicesCount = indicesData.data.length/3;
                if (indicesCount > 0)   {
                    index = 0;
                    var newVertexBufferData = getVertexBufferDataForIndices(vartexBufferData, indicesData.data);

                    var param = {indices: newVertexBufferData.inds };
                    if (newVertexBufferData.uv1Data)    {
                        param.uvs = newVertexBufferData.uv1Data.data;
                    }
                    if (newVertexBufferData.uv2Data)    {
                        param.uvs1 = newVertexBufferData.uv2Data.data;
                    }
                    var normals = pc.calculateNormals( newVertexBufferData.vertexData.data, newVertexBufferData.inds);
                    param['normals'] = normals;
                    var mesh = pc.createMesh(pcApp.graphicsDevice, newVertexBufferData.vertexData.data, param);

                    allMeshes.push(mesh);
                }
            }
            else {
                console.error('Indices stride has to be 1, more than is not supported...');
            }

            startIndex++;
            indicesData = protectedFuns.getNextDataBlockBySemantic(GBSemantic.INDICES, startIndex);
        }

        return allMeshes.length > 0 ? allMeshes : undefined;
    }

    function getVertexBufferDataForIndices(_vartexBufferData, _indices) {
        var indsCount = _indices.length;
        var newVertexBufferData = {};
        var newInds = [];
        for (var k in _vartexBufferData)   {
            if (typeof(_vartexBufferData[k]) !== 'function') {
                var currData = _vartexBufferData[k];
                newVertexBufferData[k] = {data:[], stride:currData.stride};
                var newData = newVertexBufferData[k];
                var currStride = newData.stride;
                var tempInds = {};
                for (var i = 0; i < indsCount; i++) {
                    var oldVertInd = _indices[i];
                    var newVertInd = i;
                    if (isNaN(tempInds[oldVertInd]))  {
                        tempInds[oldVertInd] = newVertInd;
                        for (var j = 0; j < currStride; j++)    {
                            newData.data[newVertInd * currStride + j] = currData.data[oldVertInd * currStride + j];
                        }
                    }
                    else {
                        newVertInd = tempInds[oldVertInd];
                    }

                    if (k == 'vertexData')  {
                        newInds.push(newVertInd);
                    }
                }
            }
        }

        newVertexBufferData.inds = newInds;

        return newVertexBufferData;
    }

    function loadUV(_uvCoordsData)   {
        var uvCount = _uvCoordsData.data.length/_uvCoordsData.dataStride;
        if (uvCount > 0)    {
            if (_uvCoordsData.dataStride == 2)  {
                var allUVs = [];
                var index = 0;
                for (var i = 0; i < uvCount; i++)   {
                    var dataX = protectedFuns.getFloatDataAtIndex(_uvCoordsData, index++);
                    var dataY = protectedFuns.getFloatDataAtIndex(_uvCoordsData, index++);
                    allUVs.push(dataX);     allUVs.push(dataY);
                }
                return allUVs;
            }
            else {
                console.warn('Uv with more than 2 stride is not supported yet...');
            }
        }

        return undefined;
    }

};

SmartVizX.GeometryAsset.prototype = Object.create( SmartVizX.Asset.prototype );
SmartVizX.GeometryAsset.prototype.constructor = SmartVizX.GeometryAsset;

SmartVizX.GeometryAsset.prototype.destroy = function()  {
    SmartVizX.Asset.prototype.destroy.call(this);
    this.GeometryAsset_destroyInternal();
}
