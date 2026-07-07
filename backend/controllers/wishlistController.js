import User from "../models/User.js";

// @desc    Get logged-in user's wishlist
// @route   GET /api/wishlist
export const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("wishlist");
    res.json(user.wishlist);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a property to wishlist
// @route   POST /api/wishlist
export const addToWishlist = async (req, res, next) => {
  try {
    const { propertyId } = req.body;
    const user = await User.findById(req.user._id);

    if (user.wishlist.includes(propertyId)) {
      return res.status(400).json({ message: "Property already in wishlist" });
    }

    user.wishlist.push(propertyId);
    await user.save();
    res.status(201).json(user.wishlist);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a property from wishlist
// @route   DELETE /api/wishlist/:id
export const removeFromWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.id);
    await user.save();
    res.json(user.wishlist);
  } catch (error) {
    next(error);
  }
};
