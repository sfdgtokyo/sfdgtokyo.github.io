var gulp        = require('gulp');
var browserSync = require('browser-sync');
var sass        = require('gulp-sass')(require('sass'));
var postcss      = require('gulp-postcss');
var autoprefixer = require('autoprefixer');
var cp          = require('child_process');
var cssnano      = require('cssnano');

var bundle   = process.platform === 'win32' ? 'bundle.bat' : 'bundle';
var messages = {
    jekyllBuild: '<span style="color: grey">Running:</span> $ bundle exec jekyll build'
};

/**
 * Compile files from _scss into both _site/css (for live injecting) and site (for future jekyll builds)
 */
gulp.task('sass', function() {
  return gulp.src('assets/scss/style.scss')
    .pipe(sass({
        includePaths: ['scss'],
        onError: browserSync.notify
    }))
    .pipe(postcss([autoprefixer(), cssnano()]))
    .pipe(gulp.dest('_site/assets/css'))
    .pipe(browserSync.reload({stream:true}))
    .pipe(gulp.dest('assets/css'));
});

/**
 * Build the Jekyll Site
 */
gulp.task('jekyll-build', function(done) {
  browserSync.notify(messages.jekyllBuild);
  return cp.spawn(bundle, ['exec', 'jekyll', 'build'], {stdio: 'inherit'}).on('close', done);
});

/**
 * Rebuild Jekyll & do page reload
 */
gulp.task('jekyll-rebuild', gulp.series('jekyll-build', function (callback) {
  browserSync.reload();
  callback();
}));

/**
 * Wait for jekyll-build, then launch the Server
 */
gulp.task('browser-sync', gulp.series(gulp.parallel('sass', 'jekyll-build'), function(callback) {
    browserSync({
        server: {
            baseDir: '_site'
        }
    });
    callback();
}));

/**
 * Watch scss files for changes & recompile
 * Watch html/md files, run jekyll & reload BrowserSync
 */
gulp.task('watch', function() {
  gulp.watch(['assets/scss/*.scss', 'assets/scss/*/*.scss'], gulp.task('sass'));
  gulp.watch(['*.html', '_layouts/*.html', '_posts/*'], gulp.task('jekyll-rebuild'));
});

/**
 * Default task, running just `gulp` will compile the sass,
 * compile the jekyll site, launch BrowserSync & watch files.
 */
gulp.task('default', gulp.parallel('browser-sync', 'watch'));
