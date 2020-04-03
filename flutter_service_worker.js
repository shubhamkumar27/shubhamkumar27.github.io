'use strict';
const CACHE_NAME = 'flutter-app-cache';
const RESOURCES = {
  ".git/COMMIT_EDITMSG": "60c2c75c46e345470de5cecfc4ac8672",
".git/config": "9055d5f6deabda329954ce8391cf6267",
".git/description": "a0a7c3fff21f2aea3cfa1d0316dd816c",
".git/HEAD": "4cf2d64e44205fe628ddd534e1151b58",
".git/hooks/applypatch-msg.sample": "ce562e08d8098926a3862fc6e7905199",
".git/hooks/commit-msg.sample": "579a3c1e12a1e74a98169175fb913012",
".git/hooks/fsmonitor-watchman.sample": "ecbb0cb5ffb7d773cd5b2407b210cc3b",
".git/hooks/post-update.sample": "2b7ea5cee3c49ff53d41e00785eb974c",
".git/hooks/pre-applypatch.sample": "054f9ffb8bfe04a599751cc757226dda",
".git/hooks/pre-commit.sample": "e4db8c12ee125a8a085907b757359ef0",
".git/hooks/pre-merge-commit.sample": "39cb268e2a85d436b9eb6f47614c3cbc",
".git/hooks/pre-push.sample": "3c5989301dd4b949dfa1f43738a22819",
".git/hooks/pre-rebase.sample": "56e45f2bcbc8226d2b4200f7c46371bf",
".git/hooks/pre-receive.sample": "2ad18ec82c20af7b5926ed9cea6aeedd",
".git/hooks/prepare-commit-msg.sample": "2b5c047bdb474555e1787db32b2d2fc5",
".git/hooks/update.sample": "517f14b9239689dff8bda3022ebd9004",
".git/index": "46240110acd3e6eb0da4f88d6c32d265",
".git/info/exclude": "036208b4a1ab4a235d75c181e685e5a3",
".git/logs/HEAD": "5c712cd904a4995eddcc4613bdb6ceec",
".git/logs/refs/heads/master": "5c712cd904a4995eddcc4613bdb6ceec",
".git/logs/refs/remotes/origin/master": "db13891db4e6f75b2a88e63843f52a8d",
".git/objects/0f/816fb5068fb5d0dc1623718a94d7a34c5edfe4": "48392ce692d6328aef69a753fa305233",
".git/objects/15/9b15011009e1e691b0761e5627dc3f3aa452ad": "822c0ced8e90203ed87ff7e0082d7945",
".git/objects/1a/412088c0f53029fbe37f83cc035798c155dd75": "f1c06dfa8d91b6fb62ab8fcf4da73677",
".git/objects/1f/994cd8c5e4ba31e5ebb52bfbc734000e9d7f3d": "b70b4148fd6c44e6d0e1808ffbedc9b6",
".git/objects/24/89ff39b9d69be238f4101a9a7af5faed200f2f": "7951eef3efcf7aaae6eeeaeb6b3ffe80",
".git/objects/27/24ea7776293bf119f767de9f9eb7b00ad66c46": "75e724d559843b38c7e4ce72e0fa04c1",
".git/objects/43/f3f2532f5d1a9287f9a1ea5c53aa6c392faf7d": "6d9fb2383ea24f9c5e3301910479e05d",
".git/objects/4c/9a6ec22373b5cf8832f898e0af0d5c382e3f2b": "2e60b631b56129532065ea197306701e",
".git/objects/6f/f8583f17a6dcfd02fef72c96b93b51b329c986": "3de35ae2bf65dd6abca60ea42868ef86",
".git/objects/7a/c7af1d9471773d096ab652712fa198d256b6ec": "75363efe592ecf405ab83a2fc74e7c52",
".git/objects/81/0337fcab9374ea7916511a5b9b59c1fe38c5fd": "cc99e87ef5a5ad26f76eb93e555d98fa",
".git/objects/81/b565d4f8440f02d3c36afcaf7898d85ff685dd": "4ef6574948153d0f245e38d48dc4e625",
".git/objects/84/5f54f5a733faafa8d60b3e80d006e2d460ce20": "1b5f2947e5e54f1106df9c48bf10c6f4",
".git/objects/84/cb5a32b85efc67d9177672df8cd913d3ce69a3": "963902c4988f3145e63d82650ed603fe",
".git/objects/8c/c348517458135641c17abe903b47be5f6c0162": "23e30c9e733563abd5683ab39de9f6f2",
".git/objects/95/19e1d75e8e60fc461d42dceff7162076484747": "87166efde232eca9c4f1ad4118b6d046",
".git/objects/a4/0bc95c9cae1c82f307b7973c6ae2e1a9110748": "c70ced615b82b24b55223e22f7f9d2ad",
".git/objects/a5/c7b726925eef1f68ce832e0710598f5fca3a84": "897094a4e4e9f80bca7c8f78bf4c6c99",
".git/objects/bd/ac61292075843db8786d6268b4da7b1854e90c": "5f6bfb19ae95b400fbe116cef7a67bae",
".git/objects/d4/fe2c7571c78bec6ad811ed59085ff24a9da6f4": "834831c24dfe908c655d96c66fe4917a",
".git/objects/dd/084411b36593ac7cc86d770c3741a1aad6e020": "e7be66dda21b63aaff735cdb4921b882",
".git/objects/dd/56eabbf298449db91bfa8644c6fbb20b8e6dda": "3fa6bb294070401dbba0b01792b84ce0",
".git/objects/f7/5a773bffa3a1362efeaa56e8643f127c3f47b9": "d846085c4628a3b56a1453617f477a1d",
".git/objects/f9/54d39736c8b3085fd38260b4f0d644f912dd16": "0481b3a5896c14916600ea34b6a9e0dc",
".git/objects/fb/ae8dbfb0a996c646af7d6b5eb82ab7bb90c83f": "223e4b8a0434fa22d047e57a07d05131",
".git/refs/heads/master": "39d971de01ecfaad194699a93be8d13d",
".git/refs/remotes/origin/master": "39d971de01ecfaad194699a93be8d13d",
"assets/AssetManifest.json": "801125fca546f506babac9af4ec061ba",
"assets/FontManifest.json": "18eda8e36dfa64f14878d07846d6e17f",
"assets/fonts/MaterialIcons-Regular.ttf": "56d3ffdef7a25659eab6a68a3fbfaf16",
"assets/LICENSE": "eb7c8f467a1cb0bfe7438602e68c4896",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "115e937bb829a890521f72d2e664b632",
"assets/packages/font_awesome_flutter/lib/fonts/fa-brands-400.ttf": "5a37ae808cf9f652198acde612b5328d",
"assets/packages/font_awesome_flutter/lib/fonts/fa-regular-400.ttf": "2bca5ec802e40d3f4b60343e346cedde",
"assets/packages/font_awesome_flutter/lib/fonts/fa-solid-900.ttf": "2aa350bd2aeab88b601a593f793734c0",
"favicon.png": "bd38713c66c956e01c2a6578459a34ae",
"icons/Icon-192.png": "bd38713c66c956e01c2a6578459a34ae",
"icons/Icon-512.png": "bd38713c66c956e01c2a6578459a34ae",
"index.html": "822539bbe8ea92f2043a047ead3aee8b",
"main.dart.js": "527275915fef2c9d857722d7a4b2ac0e",
"manifest.json": "2e8a37b4fec974959fbd3c6c6f75fa69"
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
