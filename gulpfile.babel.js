import gulp from 'gulp'
import gulpCson from 'gulp-cson'

function manifest() {
  return gulp
    .src('./src/manifest.cson')
    .pipe(gulpCson())
    .pipe(gulp.dest('./novels-reader-crx/'))
}

function icon() {
  return gulp
    .src('./src/img/logo.png', { encoding: false })
    .pipe(gulp.dest('./novels-reader-crx/img/'))
}

export default gulp.parallel(manifest, icon)