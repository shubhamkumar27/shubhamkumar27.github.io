'use strict';
const CACHE_NAME = 'flutter-app-cache';
const RESOURCES = {
  "assets/AssetManifest.json": "8c2b975654b0683cbe0a06ef490a3d03",
"assets/assets/codechef.png": "d8086b399ea563216867ce70e422ecd4",
"assets/assets/crio.jpg": "b875b3ca8e5308dfcd39b47dc276d229",
"assets/assets/django.jpg": "00802bef0f3d649ac68b510c26a91d8a",
"assets/assets/django.png": "62859287bd1503d16eba8764db1ec144",
"assets/assets/django1.jpg": "e523fcff3ccb8a74b6d9d6c6871ac5e5",
"assets/assets/django33.png": "b65461c311183c37f707e707dfb438f6",
"assets/assets/django4.jpg": "b3540d8248ebe1e1d6682652973e8cc4",
"assets/assets/flutter.jpg": "61fc7fe604d23842af3a20395d0c82cc",
"assets/assets/flutter1.png": "37211e11bdbbe9d01d50bd472c602a2e",
"assets/assets/hackerrank.png": "b2316fdbb6d7eda1f47eb36379ab4726",
"assets/assets/leetcode.png": "ca674b5186b28e2b0edae538ee5388d0",
"assets/assets/opengenus.png": "621d9fa709db22a1c835a8716d5547ea",
"assets/assets/profile.jpg": "8e136ba53c9bd44ffb2ae60952457c0e",
"assets/assets/prog.png": "65ff0c85a427480669a8b3a2a2c64066",
"assets/assets/programmer.png": "18f245684df7e045c4c4c3d5e7cf5685",
"assets/assets/python2.jpg": "b4d677c8e8caccbc884689f44580d21b",
"assets/assets/python22.jpg": "abe9b3b1bd05e0c9b497e3154a8cfebc",
"assets/assets/robodatics.png": "f63b78ea452529dff6effb2bfc070c20",
"assets/assets/sde.png": "f6da62a5384c1501db81506b7e8754cd",
"assets/assets/tkinter.png": "b5dba7a5121219cd3148ad00c0c5929f",
"assets/assets/tkinter2.jpg": "a1d553ba276a063b3070f685275583e7",
"assets/assets/tkinter22.jpg": "d5a6fbe844ddd9bb582ab6f625539ecb",
"assets/FontManifest.json": "18eda8e36dfa64f14878d07846d6e17f",
"assets/fonts/MaterialIcons-Regular.ttf": "56d3ffdef7a25659eab6a68a3fbfaf16",
"assets/LICENSE": "5b69cee48beb7800dd83e2302db72db3",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "115e937bb829a890521f72d2e664b632",
"assets/packages/font_awesome_flutter/lib/fonts/fa-brands-400.ttf": "5a37ae808cf9f652198acde612b5328d",
"assets/packages/font_awesome_flutter/lib/fonts/fa-regular-400.ttf": "2bca5ec802e40d3f4b60343e346cedde",
"assets/packages/font_awesome_flutter/lib/fonts/fa-solid-900.ttf": "2aa350bd2aeab88b601a593f793734c0",
"favicon.png": "5dcef449791fa27946b3d35ad8803796",
"icons/Icon-192.png": "ac9a721a12bbc803b44f645561ecb1e1",
"icons/Icon-512.png": "96e752610906ba2a93c65f8abe1645f1",
"index.html": "abac5c47672f5c892d49a1a56fba44dd",
"main.dart.js": "17a899b8e5b165657098f0dba449f741",
"manifest.json": "df04d02f71b50e76ea24aada7b74d1b1"
};

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (cacheName) {
      return caches.delete(cacheName);
    }).then(function (_) {
      return caches.open(CACHE_NAME);
    }).then(function (cache) {
      return cache.addAll(Object.keys(RESOURCES));
    })
  );
});

self.addEventListener('fetch', function (event) {
  event.respondWith(
    caches.match(event.request)
      .then(function (response) {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
