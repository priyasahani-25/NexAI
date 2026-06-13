import mongoose, { Document as MongooseDocument, Schema } from 'mongoose';

export interface IDocument extends MongooseDocument {
  userId: mongoose.Types.ObjectId;
  fileName: string;
  fileType: string;
  uploadDate: Date;
  vectorized: boolean;
}

const documentSchema = new Schema<IDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    fileName: { type: String, required: true },
    fileType: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
    vectorized: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

const Document = mongoose.model<IDocument>('Document', documentSchema);

export default Document;
