
import mongoose from 'mongoose';
import { migrateSeleniumCode } from '../engines/seleniumToPlaywright.js';
import { Migration } from '../models/Migration.js';

function formatMigration(migration) {
  return {
    id: migration.id,
    fileName: migration.fileName,
    sourceCode: migration.sourceCode,
    convertedCode: migration.convertedCode,
    mappingsUsed: migration.mappingsUsed,
    warnings: migration.warnings,
    status: migration.status,
    createdAt: migration.createdAt,
  };
}

export async function createMigration(req, res, next) {
  try {
    const { sourceCode, fileName } = req.body ?? {};

    if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
      return res.status(400).json({
        error: 'Please provide Selenium Java code.',
      });
    }

    if (typeof fileName !== 'string' || !fileName.trim()) {
      return res.status(400).json({
        error: 'Please provide a Java filename.',
      });
    }

    if (sourceCode.length > 50000) {
      return res.status(413).json({
        error: 'Code must be smaller than 50,000 characters.',
      });
    }

    const result = migrateSeleniumCode(sourceCode);
    const hasWarnings = Array.isArray(result.warnings) && result.warnings.length > 0;
    const status =
      result.status === 'failed'
        ? 'failed'
        : hasWarnings || result.status !== 'converted'
          ? 'partial'
          : 'success';

    const migration = await Migration.create({
      userId: req.userId,
      fileName: fileName.trim().slice(0, 255),
      sourceCode,
      convertedCode: result.convertedCode,
      mappingsUsed: result.mappingsUsed,
      warnings: result.warnings,
      status,
    });

    return res.status(201).json({
      message:
        status === 'success'
          ? 'Migration completed and saved.'
          : 'Migration completed with warnings. Manual review is required.',
      migration: formatMigration(migration),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMigrationHistory(req, res, next) {
  try {
    const migrations = await Migration.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('fileName status createdAt mappingsUsed warnings');

    return res.json({
      migrations: migrations.map((migration) => ({
        id: migration.id,
        fileName: migration.fileName,
        status: migration.status,
        createdAt: migration.createdAt,
        mappingsCount: Array.isArray(migration.mappingsUsed) ? migration.mappingsUsed.length : 0,
        warningsCount: Array.isArray(migration.warnings) ? migration.warnings.length : 0,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMigrationById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid migration ID.' });
    }

    const migration = await Migration.findOne({ _id: id, userId: req.userId });
    if (!migration) {
      return res.status(404).json({ error: 'Migration record not found.' });
    }

    return res.json({ migration: formatMigration(migration) });
  } catch (error) {
    return next(error);
  }
}
