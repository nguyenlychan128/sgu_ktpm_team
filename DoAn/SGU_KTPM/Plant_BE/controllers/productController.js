const productModel = require("../models/productModel");

exports.getNew = async (req, res) => {
  try {
    const product = await productModel.getNew();
    if (!product) return res.status(404).send("Product not found");
    res.status(200).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Fetch failed" });
  }
}

exports.getAll = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const offset = (page - 1) * limit;

    const { data, total } = await productModel.getAll({
      offset,
      limit,
    });

    res.json({
      data,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getLimit = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 8;
    const keyword = req.query.keyword || "";
    const categoryid = req.query.categoryid || "";
    const price = req.query.price || "";
    const offset = (page - 1) * limit;

    const { data, total } = await productModel.getLimit({
      offset,
      limit,
      keyword,
      categoryid,
      price
    });

    res.json({
      data,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getById = async (req, res) => {
  try {
    const product = await productModel.getById(req.params.id);
    if (!product) return res.status(404).send("Product not found");
    res.json(product);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const id = req.params.id;

    // Nếu có ảnh mới upload qua multer thì dùng tên file đó
    let ImgURL = req.file ? req.file.filename : req.body.ImgURL;

    // Gom dữ liệu cần update
    const updatedProduct = {
      pName: req.body.pName,
      pPrice: req.body.pPrice,
      pDesc: req.body.pDesc,
      CategoryID: req.body.CategoryID,
      ImgURL: ImgURL, // giữ lại ảnh cũ nếu không upload mới
    };

    await productModel.updateProduct(id, updatedProduct);

    res.json({ message: "Product updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
}

exports.addProduct = async (req, res) => {
  try {
    const { pName, pPrice, pDesc, CategoryID } = req.body;
    const ImgURL = req.file ? req.file.filename : "default.jpg";
    
    await productModel.addProduct({ pName, pPrice, pDesc, CategoryID, ImgURL });
    
    res.json({ message: "Add product successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Add failed" });
  }
}

exports.softDeleteProduct = async (req, res) => {
  try {
    await productModel.softDeleteProduct(req.params.id);
    res.json({ message: "Soft delete product successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Soft delete failed" });
  }
}

exports.deleteProduct = async (req, res) => {
  try {
    await productModel.deleteProduct(req.params.id);
    res.json({ message: "Delete product successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
}