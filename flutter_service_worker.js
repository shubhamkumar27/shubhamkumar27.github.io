'use strict';
const CACHE_NAME = 'flutter-app-cache';
const RESOURCES = {
  ".git/COMMIT_EDITMSG": "4ff94f2dab7bd8f696761e33b15f86cd",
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
".git/index": "56055e6dea28c07389c547da1ad0beea",
".git/info/exclude": "036208b4a1ab4a235d75c181e685e5a3",
".git/logs/HEAD": "d4caa57bbaee66dcec2ec61a4ed18e41",
".git/logs/refs/heads/master": "d4caa57bbaee66dcec2ec61a4ed18e41",
".git/logs/refs/remotes/origin/master": "731678d4ff6bac81884a35f8b1befbe7",
".git/objects/08/370fa909a1f8850576c6e36b9819e0a31a33cc": "12d880240ce1a72f1010f3cdf277a11d",
".git/objects/08/464b531ab00ba106f84324a9f3dc2f82648278": "a0eac5b833baf083be1a755fcb08d65b",
".git/objects/0e/b91a2643869b2ffb0afa54c622ecb49985c2d3": "ac9faf529db906e01e07f24286390951",
".git/objects/0f/816fb5068fb5d0dc1623718a94d7a34c5edfe4": "48392ce692d6328aef69a753fa305233",
".git/objects/12/b5b4343e68de9881e28d456046d8c16c6b3522": "dcc42483267870354248b43588a4dbff",
".git/objects/15/9b15011009e1e691b0761e5627dc3f3aa452ad": "822c0ced8e90203ed87ff7e0082d7945",
".git/objects/1a/412088c0f53029fbe37f83cc035798c155dd75": "f1c06dfa8d91b6fb62ab8fcf4da73677",
".git/objects/1f/994cd8c5e4ba31e5ebb52bfbc734000e9d7f3d": "b70b4148fd6c44e6d0e1808ffbedc9b6",
".git/objects/21/896440c8b75205c65b9c72e160248ed808bb8c": "c687ce78c5dd48a2c7e4691eb88be708",
".git/objects/24/89ff39b9d69be238f4101a9a7af5faed200f2f": "7951eef3efcf7aaae6eeeaeb6b3ffe80",
".git/objects/27/24ea7776293bf119f767de9f9eb7b00ad66c46": "75e724d559843b38c7e4ce72e0fa04c1",
".git/objects/30/717790b61383969f6d4656a99022c97d323fbb": "f4d84ad9a65e6541578bf0e4e245763d",
".git/objects/33/7747096e2275ceed894cd0c40a67bbbce4d898": "77632909bb2afd68f679a832bc6ac6a3",
".git/objects/43/f3f2532f5d1a9287f9a1ea5c53aa6c392faf7d": "6d9fb2383ea24f9c5e3301910479e05d",
".git/objects/44/f898014120292ffc58f0c8b22046fe327d0395": "fa70110df2f0f4889449c27352f1a87d",
".git/objects/47/3e2b180c8b22d5639a271f962c130c9af70eb7": "5014d60bf68af489810c1e67d59680ac",
".git/objects/48/b7b69d69ebdd4f2542e01d6401a0ad7c1c3102": "ae1eb81b3654d6b0b06bc633be854669",
".git/objects/4c/9a6ec22373b5cf8832f898e0af0d5c382e3f2b": "2e60b631b56129532065ea197306701e",
".git/objects/51/500f0bbced779758b3b950e099c212de42a245": "ddde66545672c42040cc336b4b462215",
".git/objects/5a/af98ebe958efbc354f232c5b2a8a2c690937aa": "c5e3e988a08869582b544e68c1254d74",
".git/objects/5c/d4e32aedb92b73e5fcad8cadc95d3e8556588d": "7d4d96f53185e8b945152074fe53f3e6",
".git/objects/5f/4342c610fd02253a66b0ea027420eeecc96f1c": "6a7ba99f07529266e1aa6b17f842da99",
".git/objects/62/971f7e9375816648397177a373d61db7193120": "16eb0581765f9d15f84e35f89bf25cdc",
".git/objects/66/11b4c80e984e15b4f65ee31fa72bd4d4262ae7": "489676434cde78545a416ba3baa384c8",
".git/objects/6f/f8583f17a6dcfd02fef72c96b93b51b329c986": "3de35ae2bf65dd6abca60ea42868ef86",
".git/objects/71/2ab98f2383b1618e6eec5c9583c36569477a82": "28c74758333f18c8713dcdc75998b097",
".git/objects/72/7be2f8957ace43efc24b2d815524e06f931f1d": "e1f3cb35cb43dd0831e18c8d09355483",
".git/objects/74/ae38bc9f3d1f92441be0136a34a7ae509ea859": "faef682ca0a02c35bfba19d7ba7e4223",
".git/objects/79/7ecc48e73579e678fea2cd76fc60a8e884995b": "1f34f358d4db7b6462f6436d89af34ac",
".git/objects/79/ee70b85a9b9041becaacd7953e04e0e5db5cc3": "ddf32030c736c7bad603e88c412eb332",
".git/objects/7a/c7af1d9471773d096ab652712fa198d256b6ec": "75363efe592ecf405ab83a2fc74e7c52",
".git/objects/81/0337fcab9374ea7916511a5b9b59c1fe38c5fd": "cc99e87ef5a5ad26f76eb93e555d98fa",
".git/objects/81/8fd58c6086a747a1e45a48ab5d3d838bbf5f94": "61ce727e7f5b4106770eebc8ad2d2918",
".git/objects/81/b565d4f8440f02d3c36afcaf7898d85ff685dd": "4ef6574948153d0f245e38d48dc4e625",
".git/objects/84/5f54f5a733faafa8d60b3e80d006e2d460ce20": "1b5f2947e5e54f1106df9c48bf10c6f4",
".git/objects/84/cb5a32b85efc67d9177672df8cd913d3ce69a3": "963902c4988f3145e63d82650ed603fe",
".git/objects/87/b8c41f7c0b5bb9bb5ad00e4b7fd11f78096603": "33bda683835d1c29988060574e8726c9",
".git/objects/8c/c348517458135641c17abe903b47be5f6c0162": "23e30c9e733563abd5683ab39de9f6f2",
".git/objects/95/19e1d75e8e60fc461d42dceff7162076484747": "87166efde232eca9c4f1ad4118b6d046",
".git/objects/97/631c2a743e5bf0c44f132b10de94f6736c1533": "dc7b19f7f98c6d5ac974face3ceec000",
".git/objects/a4/0bc95c9cae1c82f307b7973c6ae2e1a9110748": "c70ced615b82b24b55223e22f7f9d2ad",
".git/objects/a5/c7b726925eef1f68ce832e0710598f5fca3a84": "897094a4e4e9f80bca7c8f78bf4c6c99",
".git/objects/b0/66ac0111ea68b134b3f63c09f1893810f2fac6": "ae4353e665d008de53fb4e89d28f2c73",
".git/objects/bd/ac61292075843db8786d6268b4da7b1854e90c": "5f6bfb19ae95b400fbe116cef7a67bae",
".git/objects/ce/d1e3b842c38f71ea98a1f962b70479b1f04dc8": "99a0d9500da2a0dc00e35eaf65ffc9ab",
".git/objects/d2/e60a40e8a659761bd70a710d20a2f7b27df20f": "78eeae6401ab5187ea8d020e46c370b4",
".git/objects/d4/fe2c7571c78bec6ad811ed59085ff24a9da6f4": "834831c24dfe908c655d96c66fe4917a",
".git/objects/dd/084411b36593ac7cc86d770c3741a1aad6e020": "e7be66dda21b63aaff735cdb4921b882",
".git/objects/dd/56eabbf298449db91bfa8644c6fbb20b8e6dda": "3fa6bb294070401dbba0b01792b84ce0",
".git/objects/df/8f951a03260564c55b2e4d496d42197686d94e": "c082378463bb1b4212f703e6425c96eb",
".git/objects/f5/fb67fb36dddade03eb177c50683d0c8376105b": "2edb838da6189cbdebf82206a0ec0e15",
".git/objects/f7/5a773bffa3a1362efeaa56e8643f127c3f47b9": "d846085c4628a3b56a1453617f477a1d",
".git/objects/f9/54d39736c8b3085fd38260b4f0d644f912dd16": "0481b3a5896c14916600ea34b6a9e0dc",
".git/objects/fb/ae8dbfb0a996c646af7d6b5eb82ab7bb90c83f": "223e4b8a0434fa22d047e57a07d05131",
".git/refs/heads/master": "3bc7904fe03b2cd0e0372af26f4f3ff1",
".git/refs/remotes/origin/master": "3bc7904fe03b2cd0e0372af26f4f3ff1",
"assets/AssetManifest.json": "801125fca546f506babac9af4ec061ba",
"assets/FontManifest.json": "18eda8e36dfa64f14878d07846d6e17f",
"assets/fonts/MaterialIcons-Regular.ttf": "56d3ffdef7a25659eab6a68a3fbfaf16",
"assets/images/1.jpg": "70e78a1d21df9cdc3f98c47c39579ad1",
"assets/images/11.jpg": "33abff90945fbe59b736c5e2ed3c2370",
"assets/images/2.jpg": "834cebc69ede475b3c9cb1050685a4fc",
"assets/images/3.jpg": "463f46be186c6a8d5e9c50959b8ec2e2",
"assets/images/4.jpg": "8d52ac663b9cc4ec9659b11687523687",
"assets/images/5.jpg": "f93c62235c00ce19b93843bf7e6ff00e",
"assets/images/codechef.png": "d8086b399ea563216867ce70e422ecd4",
"assets/images/crio.jpg": "b875b3ca8e5308dfcd39b47dc276d229",
"assets/images/django.jpg": "00802bef0f3d649ac68b510c26a91d8a",
"assets/images/django1.jpg": "e523fcff3ccb8a74b6d9d6c6871ac5e5",
"assets/images/flutter.jpg": "61fc7fe604d23842af3a20395d0c82cc",
"assets/images/hackerrank.png": "b2316fdbb6d7eda1f47eb36379ab4726",
"assets/images/leetcode.png": "ca674b5186b28e2b0edae538ee5388d0",
"assets/images/opengenus.png": "621d9fa709db22a1c835a8716d5547ea",
"assets/images/profile.jpg": "8e136ba53c9bd44ffb2ae60952457c0e",
"assets/images/robodatics.png": "f63b78ea452529dff6effb2bfc070c20",
"assets/images/sde.png": "8a64aeb7ea729c1da4ac8963c3385e30",
"assets/images/shubham.jpg": "1ffc98e6879d1c6e829e7cc35aec5c4b",
"assets/images/tkinter.png": "b5dba7a5121219cd3148ad00c0c5929f",
"assets/images/wifi.jpg": "e0cea22c17e72b14bbe13b4da0502f3b",
"assets/LICENSE": "eb7c8f467a1cb0bfe7438602e68c4896",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "115e937bb829a890521f72d2e664b632",
"assets/packages/font_awesome_flutter/lib/fonts/fa-brands-400.ttf": "5a37ae808cf9f652198acde612b5328d",
"assets/packages/font_awesome_flutter/lib/fonts/fa-regular-400.ttf": "2bca5ec802e40d3f4b60343e346cedde",
"assets/packages/font_awesome_flutter/lib/fonts/fa-solid-900.ttf": "2aa350bd2aeab88b601a593f793734c0",
"favicon.png": "bd38713c66c956e01c2a6578459a34ae",
"icons/Icon-192.png": "bd38713c66c956e01c2a6578459a34ae",
"icons/Icon-512.png": "bd38713c66c956e01c2a6578459a34ae",
"index.html": "822539bbe8ea92f2043a047ead3aee8b",
"main.dart.js": "9844c8417e8b849aeb62c3f31a09684e",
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
