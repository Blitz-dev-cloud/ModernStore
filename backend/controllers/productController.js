const products = [
  {
    id: 1,
    name: "Mechanical RGB Keyboard",
    price: 129.99,
    image: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&auto=format&fit=crop&q=60",
    category: "Peripherals"
  },
  {
    id: 2,
    name: "Wireless Gaming Mouse",
    price: 59.99,
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&auto=format&fit=crop&q=60",
    category: "Peripherals"
  },
  {
    id: 3,
    name: "4K Ultra HD Monitor",
    price: 349.50,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60",
    category: "Displays"
  },
  {
    id: 4,
    name: "Noise Cancelling Headphones",
    price: 199.00,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
    category: "Audio"
  },
  {
    id: 5,
    name: "Pro Laptop 15-inch",
    price: 1299.00,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&auto=format&fit=crop&q=60",
    category: "Computers"
  },
  {
    id: 6,
    name: "Smart Fitness Watch",
    price: 149.95,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60",
    category: "Wearables"
  }
];

exports.getAllProducts = (req, res) => {
  res.json(products);
};

exports.placeOrder = (req, res) => {
  const { productId } = req.body;
  const product = products.find((p) => p.id === productId);

  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found" });
  }

  res.json({
    success: true,
    message: `Order placed successfully for ${product.name}!`,
    orderId: Math.floor(Math.random() * 10000),
    user: req.user.email,
  });
};
