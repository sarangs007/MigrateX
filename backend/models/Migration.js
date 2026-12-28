
import mongoose from 'mongoose';

const migrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    fileName: {
      type: String,
      default: 'PastedCode.java',
    },

    sourceFramework: {
      type: String,
      default: 'Selenium',
    },

    targetFramework: {
      type: String,
      default: 'Playwright',
    },

    sourceCode: {
      type: String,
      required: true,
    },

    convertedCode: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ['success', 'partial', 'failed'],
      default: 'success',
    },

    mappingsUsed: {
      type: [String],
      default: [],
    },

    warnings: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Migration = mongoose.model('Migration', migrationSchema);
