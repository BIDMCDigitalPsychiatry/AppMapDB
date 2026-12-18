#!/bin/bash
# Generates the app icons and splash images (Android + iOS) from the MIND brain logo on white.
# Run from the repo root: bash scripts/native/make-icons.sh
set -e
SRC=public/images/logo_no_text_large.png
RES=android/app/src/main/res
M="${MAGICK:-magick}"  # ImageMagick 7; set MAGICK=/path/to/magick if it is not on PATH
brain() { "$M" "$SRC" -resize "${1}x${1}" ; }
# square icon on white, brain at $2 percent
square() { local s=$1 p=$2 out=$3; local b=$(( s * p / 100 )); "$M" -size ${s}x${s} xc:white \( "$SRC" -resize ${b}x${b} \) -gravity center -composite -alpha off "$out"; }
# Android legacy + round + adaptive foreground
for pair in mdpi:48:108 hdpi:72:162 xhdpi:96:216 xxhdpi:144:324 xxxhdpi:192:432; do
  IFS=: read d s f <<< "$pair"
  square $s 70 $RES/mipmap-$d/ic_launcher.png
  b=$(( s * 62 / 100 ))
  "$M" -size ${s}x${s} xc:none -fill white -draw "circle $((s/2)),$((s/2)) $((s/2)),0" \( "$SRC" -resize ${b}x${b} \) -gravity center -composite $RES/mipmap-$d/ic_launcher_round.png
  fb=$(( f * 52 / 100 ))
  "$M" -size ${f}x${f} xc:none \( "$SRC" -resize ${fb}x${fb} \) -gravity center -composite $RES/mipmap-$d/ic_launcher_foreground.png
done
# Android splash images (all densities/orientations)
for img in $RES/drawable*/splash.png; do
  read w h < <("$M" identify -format '%w %h\n' "$img" | tr -d '\r')
  m=$(( w < h ? w : h )); b=$(( m * 30 / 100 ))
  "$M" -size ${w}x${h} xc:white \( "$SRC" -resize ${b}x${b} \) -gravity center -composite -alpha off "$img"
done
# iOS icon (1024, no transparency) and splash
square 1024 64 ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png
for f in ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732*.png; do
  "$M" -size 2732x2732 xc:white \( "$SRC" -resize 560x560 \) -gravity center -composite -alpha off "$f"
done
echo done
