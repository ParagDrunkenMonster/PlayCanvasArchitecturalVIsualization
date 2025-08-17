var gulp = require('gulp'),
    gp_concat = require('gulp-concat'),
    gp_rename = require('gulp-rename'),
    gp_uglify = require('gulp-uglify');
    gp_obfuscator = require('gulp-javascript-obfuscator');

gulp.task('first', ['ViViz-concat', 'loader-minify']);
gulp.task('default', ['ViViz-obfuscate']);

// ---------------------------------------------------------------------------------------
// panotour-minify
// ---------------------------------------------------------------------------------------
var vivizSourceFiles = [    'dev_scripts/Settings.js',
        					'dev_scripts/Utils.js',
                            'dev_scripts/FileContainer.js',
                            'dev_scripts/Asset.js',
                            'dev_scripts/TextureManager.js',
                            'dev_scripts/GeometryAsset.js',
                            'dev_scripts/AssetLoader.js',
                            'dev_scripts/AssetManager.js',
                            'dev_scripts/MeshManager.js',
                            "dev_scripts/MaterialManager.js",
                            "dev_scripts/EventHandler.js",
                            "dev_scripts/ViVizInputHandler.js",
                            "dev_scripts/CameraController.js",
                            "dev_scripts/DebugCameraController.js",
                            "dev_scripts/ApplicationSceneData.js",
                            "dev_scripts/SceneNode.js",
                            "dev_scripts/Scene.js",
                            "dev_scripts/ViViZCameraController.js",
                            "dev_scripts/Project.js",
                            "dev_scripts/ApplicationStateMachine.js",
                            "dev_scripts/ApplicationState.js",
                            "dev_scripts/Path.js",
                            "dev_scripts/PathFollower.js",
                            "dev_scripts/CharacterController.js",
                            "dev_scripts/MainViewState.js",
                            "dev_scripts/AerialViewState.js",
                            "dev_scripts/BuildingViewState.js",
                            "dev_scripts/FloorViewState.js",
                            "dev_scripts/ApartmentViewState.js",
                            "dev_scripts/WalkthroughState.js",
                            "dev_scripts/FreeApartmentWalkState.js",
                            "dev_scripts/PannoTourSelectionState.js",
                            "dev_scripts/PannoSceneData.js",
                            "dev_scripts/PannoSphere.js",
                            "dev_scripts/MarkerSelection.js",
                            "dev_scripts/PannoProject.js",
                            "dev_scripts/PannoTourState.js",
                            "dev_scripts/Application.js",
                            "dev_scripts/SimpleStateMachine.js",
                            "dev_scripts/ViViZUI.js"
                        ];

gulp.task('ViViz-minify', function() {
    return gulp.src(vivizSourceFiles)
		.pipe(gp_concat('ViViz.min.js'))
        .pipe(gp_uglify())
        .pipe(gulp.dest('intermediate'));
});


// ---------------------------------------------------------------------------------------
// loader-minify
// ---------------------------------------------------------------------------------------
var loaderSourceFiles = [  'dev_scripts/loader/lzma-d.js',
					       'dev_scripts/loader/HttpFileLoader.js',
                           'dev_scripts/loader/Decompressor.js',
					       'dev_scripts/loader/ScriptLoader.js',];

gulp.task('loader-minify', function() {
    return gulp.src(loaderSourceFiles)
		.pipe(gp_concat('loader.min.js'))
        .pipe(gp_uglify())
        .pipe(gulp.dest('scripts'));

});

// ---------------------------------------------------------------------------------------
// panotour-concat
// ---------------------------------------------------------------------------------------
var concatSourceFiles = [   'dev_scripts/playcanvas/ammo.js',
                            'dev_scripts/playcanvas/playcanvas-latest.js',
                            'intermediate/ViViz.min.js'
                        ];

gulp.task('ViViz-concat', ['ViViz-minify'], function() {
    return gulp.src(concatSourceFiles)
		.pipe(gp_concat('ViViz.js'))
        .pipe(gulp.dest('intermediate'));

});

// ---------------------------------------------------------------------------------------
// obfuscate
// ---------------------------------------------------------------------------------------
var obfuscateSourceFiles = ['intermediate/ViViz.js'];

gulp.task('ViViz-obfuscate', ['first'], function() {
    return gulp.src(obfuscateSourceFiles)
		.pipe(gp_concat('ViViz.js'))
        //.pipe(gp_obfuscator())
        .pipe(gulp.dest('scripts'));

});
