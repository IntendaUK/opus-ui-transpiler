#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, 'transpiled', 'src');
const targetDir = 'D:\\development\\intenda\\opus\\workspaces\\transpiler\\packages\\legoz\\src';
const publicTargetDir = 'D:\\development\\intenda\\opus\\workspaces\\transpiler\\packages\\legoz\\public';
const publicSourceDir = path.join(__dirname, 'public');

// Delete contents of targetDir
try {
	if (fs.existsSync(targetDir)) {
		const items = fs.readdirSync(targetDir);
		for (const item of items) {
			const fullPath = path.join(targetDir, item);
			fs.rmSync(fullPath, { recursive: true, force: true });
		}
	}
} catch (err) {
	console.error('Error deleting contents of target dir:', err);
	process.exit(1);
}

// Delete contents of publicTargetDir
try {
	if (fs.existsSync(publicTargetDir)) {
		const items = fs.readdirSync(publicTargetDir);
		for (const item of items) {
			const fullPath = path.join(publicTargetDir, item);
			fs.rmSync(fullPath, { recursive: true, force: true });
		}
	}
} catch (err) {
	console.error('Error deleting contents of public target dir:', err);
	process.exit(1);
}

// Copy contents of sourceDir to targetDir
try {
	fs.cpSync(sourceDir, targetDir, { recursive: true });
	console.log('✔ Src copy complete.');
} catch (err) {
	console.error('Error copying src:', err);
	process.exit(1);
}

// Copy contents of publicSourceDir to publicTargetDir
try {
	fs.cpSync(publicSourceDir, publicTargetDir, { recursive: true });
	console.log('✔ Public copy complete.');
} catch (err) {
	console.error('Error copying public:', err);
	process.exit(1);
}
