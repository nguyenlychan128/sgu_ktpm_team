const inventoryModel = require("../models/inventoryModel");

exports.getStockByProductId = async (req, res) => {
  try {
    const { items } = req.body;
    for (const item of items) {
      const product = await inventoryModel.getStockByProductId(item.productId);
      //   console.log(product);
      if (product.Quantity < item.quantity) {
        return res.status(400).json({
          msg: `${item.productName} have ${product.Quantity} left.`
        });
      }
    }
    //  Nếu mọi thứ ổn thì trả về OK
    return res.status(200).json({
      status: "success",
      msg: "Stock available",
    });
  } catch (error) {
     res.status(500).send(error.message);
  }
}


exports.getAllInventory = async (req, res) => {
  try {
    const results = await inventoryModel.getAllInventory();
    res.json(results);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

exports.addInventory = async (req, res) => {
  try {
      await inventoryModel.addInventory(req.body);
      res.json({ message: "Add successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Add failed" });
    }
};

exports.deleteInventory = async (req, res) => {
  try {
      await inventoryModel.deleteInventory(req.params.id);
      res.json({ message: "Delete successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Delete failed" });
    }
};

exports.updateInventory = async (req, res) => {
    const { id } = req.params;
    const { Quantity } = req.body;
    if (Quantity <= 0)
        return res.status(400).json({ msg: "Invalid quantity" });

    try {
        await inventoryModel.updateInventory(id, Quantity);
        res.json({ msg: "Updated successfully" });
    } catch (err) {
        res.status(500).json({ msg: "Error updating inventory" });
    }
};