// Backward-compatible re-exports from generic product-service
export {
  checkStorageBucketExists,
  fetchAllProducts as fetchAllSarees,
  fetchProductById as fetchSareeById,
  createProduct as createSaree,
  updateProduct as updateSaree,
  extractStoragePath,
  deleteStorageImages,
  deleteProduct as deleteSaree,
  uploadProductImage as uploadSareeImage,
  submitInquiry,
  fetchInquiries,
  updateInquiryStatus,
} from "./product-service";
