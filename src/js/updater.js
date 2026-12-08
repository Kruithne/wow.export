/*!
	wow.export (https://github.com/Kruithne/wow.export)
	Authors: Kruithne <kruithne@gmail.com>
	License: MIT
 */
const util = require('util');
const path = require('path');
const assert = require('assert').strict;
const fsp = require('fs').promises;
const cp = require('child_process');
const constants = require('./constants');
const generics = require('./generics');
const core = require('./core');
const log = require('./log');

let updateManifest;

/**
 * Check if there are any available updates.
 * Returns a Promise that resolves to true if an update is available.
 */
const checkForUpdates = async () => {
	try {
		const localManifest = nw.App.manifest;
		const manifestURL = util.format(core.view.config.updateURL, localManifest.flavour) + 'update.json';
		log.write('Checking for updates (%s)...', manifestURL);

		const manifest = await generics.getJSON(manifestURL);

		assert(typeof manifest.guid === 'string', 'Update manifest does not contain a valid build GUID');
		assert(typeof manifest.contents === 'object', 'Update manifest does not contain a valid contents list');

		if (manifest.guid !== localManifest.guid) {
			updateManifest = manifest;
			log.write('Update available, prompting using (%s != %s)', manifest.guid, localManifest.guid);
			return true;
		}

		log.write('Not updating (%s == %s)', manifest.guid, localManifest.guid);
		return false;
	} catch (e) {
		log.write('Not updating due to error: %s', e.message);
		return false;
	}
};

/**
 * Apply an outstanding update.
 */
const applyUpdate = async () => {
	const entries = Object.entries(updateManifest.contents);
	core.showLoadingScreen(entries.length, 'Verifying local files...');

	log.write('Starting update to %s...', updateManifest.guid);

	const requiredFiles = [];

	for (let i = 0, n = entries.length; i < n; i++) {
		const [file, meta] = entries[i];

		await core.progressLoadingScreen((i + 1) + ' / ' + n);

		const localPath = path.join(constants.UPDATE.ROOT, file);
		const node = { file, meta };

		try {
			log.write('Verifying local file: %s', file);
			const stats = await fsp.stat(localPath);

			// If the file size is different, skip hashing and just mark for update.
			if (stats.size !== meta.size) {
				log.write('Marking %s for update due to size mismatch (%d != %d)', file, stats.size, meta.size);
				requiredFiles.push(node);
				continue;
			}

			// Verify local sha256 hash with remote one.
			log.write('Hashing local file %s for verification (size: %d bytes)...', file, stats.size);
			const localHash = await generics.getFileHash(localPath, 'sha256', 'hex');
			log.write('Hash calculated for %s: %s', file, localHash);

			if (localHash !== meta.hash) {
				log.write('Marking %s for update due to hash mismatch (%s != %s)', file, localHash, meta.hash);
				requiredFiles.push(node);
				continue;
			}

			log.write('File %s verified successfully', file);
		} catch (e) {
			// Error thrown, likely due to file not existing.
			log.write('Marking %s for update due to local error: %s', file, e.message);
			requiredFiles.push(node);
		}
	}

	const downloadSize = generics.filesize(requiredFiles.map(e => e.meta.compSize).reduce((total, val) => total + val));
	log.write('%d files (%s) marked for download.', requiredFiles.length, downloadSize);

	core.showLoadingScreen(requiredFiles.length, 'Downloading updates...');

	// Create .update directory here and then check if it exists and is writeable. If not, we can't continue.
	try{
		await generics.createDirectory(constants.UPDATE.DIRECTORY);
		if(!await generics.directoryIsWritable(constants.UPDATE.DIRECTORY)) {
			throw new Error('.update directory does not exist or is not writable');
		}
	}catch(e){
		log.write('Failed to create directory for update files: %s', e.message);
		core.view.loadingTitle = 'wow.export couldn\'t create the update directory. Ensure it has write permissions to its folder and restart the app, or update manually.';
		return;
	}

	const remoteEndpoint = util.format(core.view.config.updateURL, nw.App.manifest.flavour) + 'update';
	for (let i = 0, n = requiredFiles.length; i < n; i++) {
		const node = requiredFiles[i];
		const localFile = path.join(constants.UPDATE.DIRECTORY, node.file);
		log.write('Downloading %s to %s', node.file, localFile);

		await core.progressLoadingScreen(util.format('%d / %d (%s)', i + 1, n, downloadSize));
		await generics.downloadFile(remoteEndpoint, localFile, node.meta.ofs, node.meta.compSize, true, node.meta.permissions);
	}

	core.view.loadingTitle = 'Restarting application...';
	await launchUpdater();
};

/**
 * Launch the external updater process and exit.
 */
const launchUpdater = async () => {
	// On the rare occurrence that we've updated the updater, the updater
	// cannot update the updater, so instead we update the updater here.
	const helperApp = path.join(constants.UPDATE.ROOT, constants.UPDATE.HELPER);
	const updatedApp = path.join(constants.UPDATE.DIRECTORY, constants.UPDATE.HELPER);

	try {
		log.write('Checking for updater application at %s', updatedApp);
		const updaterExists = await generics.fileExists(updatedApp);
		log.write('Updater exists check: %s', updaterExists);

		if (updaterExists) {
			log.write('Renaming updater from %s to %s', updatedApp, helperApp);
			await fsp.rename(updatedApp, helperApp);
			log.write('Updater renamed successfully');
		}

		log.write('Spawning updater process: %s with parent PID %d', helperApp, process.pid);

		// Launch the updater application.
		const child = cp.spawn(helperApp, [process.pid], { detached: true, stdio: 'ignore' });

		// wait for the spawn to succeed or fail so a missing helper does not exit the app
		await new Promise((resolve, reject) => {
			child.once('spawn', resolve);
			child.once('error', (err) => {
				log.write('ERROR: Failed to spawn updater: %s', err.message);
				reject(err);
			});
		});

		log.write('Updater spawned successfully (PID: %d), detaching...', child.pid);

		child.unref();
		log.write('Exiting main process to allow update...');
		process.exit();
	} catch (e) {
		log.write('Failed to restart for update: %s', e.message);
		log.write(e);
	}
};

module.exports = { checkForUpdates, applyUpdate };