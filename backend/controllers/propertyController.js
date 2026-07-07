import Property from "../models/Property.js";

// @desc    Get all properties with optional search/filter + pagination
// @route   GET /api/properties
export const getProperties = async (req, res, next) => {
  try {
    const {
      city,
      location,
      propertyType,
      bedrooms,
      minPrice,
      maxPrice,
      minArea,
      furnishedStatus,
      parking,
      lift,
      swimmingPool,
      gym,
      security,
      garden,
      petFriendly,
      schoolNearby,
      hospitalNearby,
      metroNearby,
      search,
      page = 1,
      limit = 9,
    } = req.query;

    const query = {};

    if (city) query.city = new RegExp(city, "i");
    if (location) query.location = new RegExp(location, "i");
    if (propertyType) query.propertyType = propertyType;
    if (bedrooms) query.bedrooms = Number(bedrooms);
    if (furnishedStatus) query.furnishedStatus = furnishedStatus;
    if (minArea) query.area = { $gte: Number(minArea) };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (parking === "true") query.parking = true;

    // Amenity filters
    const amenityMap = {
      lift, swimmingPool, gym, security, garden,
      petFriendly, schoolNearby, hospitalNearby, metroNearby,
    };
    Object.entries(amenityMap).forEach(([key, value]) => {
      if (value === "true") query[`amenities.${key}`] = true;
    });

    if (search) {
      query.$text = { $search: search };
    }

    const pageNum = Math.max(Number(page), 1);
    const limitNum = Math.max(Number(limit), 1);

    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.json({
      properties,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      totalResults: total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single property by id (increments view count)
// @route   GET /api/properties/:id
export const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!property) return res.status(404).json({ message: "Property not found" });
    res.json(property);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a property (admin only)
// @route   POST /api/properties
export const createProperty = async (req, res, next) => {
  try {
    const property = await Property.create(req.body);
    res.status(201).json(property);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a property (admin only)
// @route   PUT /api/properties/:id
export const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!property) return res.status(404).json({ message: "Property not found" });
    res.json(property);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a property (admin only)
// @route   DELETE /api/properties/:id
export const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndDelete(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });
    res.json({ message: "Property removed" });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin dashboard stats
// @route   GET /api/properties/stats/summary
export const getStats = async (req, res, next) => {
  try {
    const totalProperties = await Property.countDocuments();
    const avgPriceAgg = await Property.aggregate([
      { $group: { _id: null, avgPrice: { $avg: "$price" } } },
    ]);
    const mostViewed = await Property.find().sort({ views: -1 }).limit(5);

    res.json({
      totalProperties,
      averagePrice: avgPriceAgg[0]?.avgPrice || 0,
      mostViewed,
    });
  } catch (error) {
    next(error);
  }
};
