/*!
	wow.export (https://github.com/Kruithne/wow.export)
	Authors: Kruithne <kruithne@gmail.com>
	License: MIT
 */

// This file defines constants used throughout the application.
const path = require('path');
const os = require('os');

// on macOS, process.execPath points to the renderer helper binary deep inside
// the framework, not the app root. use __dirname (app.nw/src/) instead.
const INSTALL_PATH = process.platform === 'darwin'
	? nw.__dirname
	: path.dirname(process.execPath);
const DATA_PATH = nw.App.dataPath;

// on macOS, update manifest paths are relative to the portable root (the
// directory containing the .app bundle), not app.nw inside it.
const UPDATE_ROOT = process.platform === 'darwin'
	? path.resolve(nw.__dirname, '..', '..', '..', '..')
	: INSTALL_PATH;

// the macOS build ships the updater as a plain executable named 'updater'
const UPDATER_EXT = { win32: '.exe' };

const getBlenderBaseDir = () => {
	const platform = os.platform();
	const home_dir = os.homedir();
	
	switch (platform) {
		case 'win32':
			return path.join(process.env.APPDATA, 'Blender Foundation', 'Blender');
		case 'darwin': // macOS
			return path.join(home_dir, 'Library', 'Application Support', 'Blender');
		case 'linux':
		default:
			return path.join(home_dir, '.config', 'blender');
	}
};

module.exports = {
	INSTALL_PATH, // Path to the application installation.
	DATA_PATH, // Path to the users data directory.
	RUNTIME_LOG: path.join(DATA_PATH, 'runtime.log'), // Path to the runtime log.
	LAST_EXPORT: path.join(DATA_PATH, 'last_export'), // Location of the last export.
	MAX_RECENT_LOCAL: 3, // Maximum recent local installations to remember.

	// Location of GL shaders.
	SHADER_PATH: path.join(INSTALL_PATH, 'src', 'shaders'),

	// Current version of wow.export
	VERSION: nw.App.manifest.version,

	// Filter used to filter out WMO LOD files.
	LISTFILE_MODEL_FILTER: /(_\d\d\d_)|(_\d\d\d.wmo$)|(lod\d.wmo$)/,

	// User-agent used for HTTP/HTTPs requests.
	USER_AGENT: 'wow.export (' + (nw.App.manifest.version) + ')',

	// Defines Blender constants.
	BLENDER: {
		DIR: getBlenderBaseDir(), // Blender app-data directory (cross-platform).
		ADDON_DIR: path.join('scripts', 'addons', 'io_scene_wowobj'), // Install path for add-ons
		LOCAL_DIR: path.join(INSTALL_PATH, 'addon', 'io_scene_wowobj'), // Local copy of our Blender add-on.
		ADDON_ENTRY: '__init__.py', // Add-on entry point that contains the version.
		MIN_VER: 2.8 // Minimum version supported by our add-on.
	},

	// Defines game-specific constants.
	GAME: {
		MAP_SIZE: 64,
		MAP_SIZE_SQ: 4096, // MAP_SIZE ^ 2
		MAP_COORD_BASE: 51200 / 3,
		TILE_SIZE: (51200 / 3) / 32,
		MAP_OFFSET: 17066,
	},

	CACHE: {
		DIR: path.join(DATA_PATH, 'casc'), // Cache directory.
		SIZE: path.join(DATA_PATH, 'casc', 'cachesize'), // Cache size.
		INTEGRITY_FILE: path.join(DATA_PATH, 'casc', 'cacheintegrity'), // Cache integrity file.
		SIZE_UPDATE_DELAY: 5000, // Milliseconds to buffer cache size update writes.
		DIR_BUILDS: path.join(DATA_PATH, 'casc', 'builds'), // Build-specific cache directory.
		DIR_INDEXES: path.join(DATA_PATH, 'casc', 'indices'), // Cache for archive indexes.
		DIR_DATA: path.join(DATA_PATH, 'casc', 'data'), // Cache for single data files.
		DIR_DBD: path.join(DATA_PATH, 'casc', 'dbd'), // Cache for DBD files.
		DIR_LISTFILE: path.join(DATA_PATH, 'casc', 'listfile'), // Master listfile cache directory.
		BUILD_MANIFEST: 'manifest.json', // Build-specific manifest file.
		BUILD_LISTFILE: 'listfile', // Build-specific listfile file.
		BUILD_ENCODING: 'encoding', // Build-specific encoding file.
		BUILD_ROOT: 'root', // Build-specific root file.
		LISTFILE_DATA: 'listfile.txt', // Master listfile data file.
		TACT_KEYS: path.join(DATA_PATH, 'tact.json'), // Tact key cache.
		REALMLIST: path.join(DATA_PATH, 'realmlist.json'), // Realmlist cache.
		SUBMIT_URL: 'https://www.kruithne.net/wow.export/v2/cache/submit',
		FINALIZE_URL: 'https://www.kruithne.net/wow.export/v2/cache/finalize',
		STATE_FILE: path.join(DATA_PATH, 'cache_state.json'),
	},

	CONFIG:  {
		DEFAULT_PATH: path.join(INSTALL_PATH, 'src', 'default_config.jsonc'), // Path of default configuration file.
		USER_PATH: path.join(DATA_PATH, 'config.json') // Path of user-defined configuration file.
	},

	UPDATE: {
		ROOT: UPDATE_ROOT, // Root path for update file resolution.
		DIRECTORY: path.join(UPDATE_ROOT, '.update'), // Temporary directory for storing update data.
		HELPER: 'updater' + (UPDATER_EXT[process.platform] || '') // Path to update helper application.
	},

	// product: Internal product ID.
	// title: Label as it appears on the Battle.net launcher.
	// tag: Specific version tag.
	PRODUCTS: [
		{ product: 'wow', title: 'World of Warcraft', tag: 'Retail' },
		{ product: 'wowt', title: 'PTR: World of Warcraft', tag: 'PTR' },
		{ product: 'wowxptr', title: 'PTR 2: World of Warcraft', tag: 'PTR 2'},
		{ product: 'wow_beta', title: 'Beta: World of Warcraft', tag: 'Beta' },
		{ product: 'wow_classic', title: 'World of Warcraft Classic', tag: 'Classic' },
		{ product: 'wow_classic_beta', title: 'Beta: World of Warcraft Classic', tag: 'Classic Beta' },
		{ product: 'wow_classic_ptr', title: 'PTR: World of Warcraft Classic', tag: 'Classic PTR' },
		{ product: 'wow_classic_era', title: 'World of Warcraft Classic Era', tag: 'Classic Era' },
		{ product: 'wow_classic_era_ptr', title: 'PTR: World of Warcraft Classic Era', tag: 'Classic Era PTR' },
		{ product: 'wow_classic_titan', title: 'World of Warcraft Classic Titan Reforged', tag: 'Classic Titan' },
		{ product: 'wow_anniversary', title: 'World of Warcraft Classic Anniversary', tag: 'Classic Anniversary' },
		{ product: 'wowf', title: 'World of Warcraft Forever', tag: 'Forever' }
	],

	PATCH: {
		REGIONS: [
			{ tag: 'eu', name: 'Europe' },
			{ tag: 'us', name: 'Americas' },
			{ tag: 'kr', name: 'Korea' },
			{ tag: 'tw', name: 'Taiwan' },
			{ tag: 'cn', name: 'China' }
		],
		DEFAULT_REGION: 'us', // Region which is selected by default.
		HOST: 'https://%s.version.battle.net/', // Blizzard patch server host.
		HOST_CHINA: 'https://cn.version.battlenet.com.cn/', // Blizzard China patch server host.
		SERVER_CONFIG: '/cdns', // CDN config file on patch server.
		VERSION_CONFIG: '/versions' // Versions config file on patch server.
	},

	BUILD: {
		MANIFEST: '.build.info', // File that contains version information in local installs.
		DATA_DIR: 'Data'
	},

	TIME: {
		DAY: 86400000 // Milliseconds in a day.
	},

	KINO: {
		API_URL: 'https://www.kruithne.net/wow.export/v2/get_video',
		POLL_INTERVAL: 20000
	},

	MAGIC: {
		M3DT: 0x5444334D, // M3 model magic.
		MD21: 0x3132444D, // M2 model magic.
		MD20: 0x3032444D // M2 model magic (legacy)
	},

	FILE_IDENTIFIERS: [
		{ match: 'OggS', ext: '.ogg' },
		{ match: ['ID3', '\xFF\xFB', '\xFF\xF3', '\xFF\xF2'], ext: '.mp3' },
		{ match: 'AFM2', ext: '.anim' },
		{ match: 'AFSA', ext: '.anim' },
		{ match: 'AFSB', ext: '.anim' },
		{ match: 'BLP2', ext: '.blp' },
		{ match: 'MD20', ext: '.m2' },
		{ match: 'MD21', ext: '.m2' },
		{ match: 'M3DT', ext: '.m3' },
		{ match: 'SKIN', ext: '.skin' },
		{ match: '\x01\x00\x00\x00BIDA', ext: '.bone' },
		{ match: 'SYHP\x02\x00\x00\x00', ext: '.phys' },
		{ match: 'HSXG', ext: '.bls' },
		{ match: 'RVXT', ext: '.tex' },
		{ match: 'RIFF', ext: '.avi' },
		{ match: 'WDC3', ext: '.db2' },
		{ match: 'WDC4', ext: '.db2' }
	],

	// nav button order (module names)
	NAV_BUTTON_ORDER: [
		'tab_models',
		'tab_textures',
		'tab_characters',
		'tab_items',
		'tab_item_sets',
		'tab_decor',
		'tab_creatures',
		'tab_audio',
		'tab_videos',
		'tab_maps',
		'tab_zones',
		'tab_text',
		'tab_fonts',
		'tab_data',
		'tab_models_legacy',
		'legacy_tab_textures',
		'legacy_tab_audio',
		'legacy_tab_fonts',
		'legacy_tab_maps',
		'legacy_tab_data',
		'legacy_tab_files'
	],

	// context menu item order (module names or static option IDs)
	CONTEXT_MENU_ORDER: [
		'tab_blender',
		'tab_changelog',
		'runtime-log',
		'tab_raw',
		'tab_install',
		'settings',
		'restart',
		'reload-shaders',
		'reload-style',
		'reload-active',
		'reload-all',
		'tab_help'
	],

	FONT_PREVIEW_QUOTES: [
		'You take no candle!',
		'Keep your feet on the ground.',
		'Me not that kind of orc!',
		'Time is money, friend.',
		'Something need doing?',
		'For the Horde!',
		'For the Alliance!',
		'Light be with you.',
		'Stay away from da voodoo.',
		'My magic will tear you apart!',
		'All I ever wanted to do was study!',
		'Put your faith in the light...',
		'Storm, earth, and fire! Heed my call!',
		'Avast ye swabs, repel the invaders!'
	],

	EXPANSIONS: [
		{ id: 0, name: 'Classic', shortName: 'Classic' },
		{ id: 1, name: 'The Burning Crusade', shortName: 'TBC' },
		{ id: 2, name: 'Wrath of the Lich King', shortName: 'WotLK' },
		{ id: 3, name: 'Cataclysm', shortName: 'Cataclysm' },
		{ id: 4, name: 'Mists of Pandaria', shortName: 'MoP' },
		{ id: 5, name: 'Warlords of Draenor', shortName: 'WoD' },
		{ id: 6, name: 'Legion', shortName: 'Legion' },
		{ id: 7, name: 'Battle for Azeroth', shortName: 'BfA' },
		{ id: 8, name: 'Shadowlands', shortName: 'SL' },
		{ id: 9, name: 'Dragonflight', shortName: 'DF' },
		{ id: 10, name: 'The War Within', shortName: 'TWW' },
		{ id: 11, name: 'Midnight', shortName: 'Midnight' },
		{ id: 12, name: 'The Last Titan', shortName: 'TLT' }
	]
};