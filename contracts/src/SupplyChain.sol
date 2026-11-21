
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.37;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

contract SupplyChain is AccessControl {

    // ==========================================
    // 1. PRODUCT DATA STRUCTURE
    // ==========================================

    struct Product {
        uint256 productId;
        string name;
        string description;
        address manufacturer;
        uint256 createdAt;
        bool exists;
    }

    // ==========================================
    // 2. BATCH STATUS
    // ==========================================

    enum BatchStatus {
        Registered,
        AtSupplier,
        InTransit,
        AtDistributor,
        AtRetailer,
        Delivered
    }

    // ==========================================
    // 3. BATCH DATA STRUCTURE
    // ==========================================

    struct Batch {
        uint256 batchId;
        uint256 productId;
        string batchCode;
        address currentOwner;
        BatchStatus status;
        uint256 createdAt;
        bool exists;
    }

    // ==========================================
    // 4. TRACKING EVENT STRUCTURE
    // ==========================================

    struct TrackingEvent {
        BatchStatus status;
        string location;
        string notes;
        address recordedBy;
        uint256 timestamp;
    }

    // ==========================================
    // 5. OWNERSHIP EVENT STRUCTURE
    // ==========================================

    struct OwnershipEvent {
        address previousOwner;
        address newOwner;
        uint256 timestamp;
    }

    // ==========================================
    // 6. BLOCKCHAIN STORAGE
    // ==========================================

    uint256 private nextProductId = 1;
    uint256 private nextBatchId = 1;

    mapping(uint256 => Product) private products;
    mapping(uint256 => Batch) private batches;

    mapping(uint256 => TrackingEvent[]) private batchHistory;

    mapping(uint256 => OwnershipEvent[])
        private batchOwnershipHistory;

    mapping(uint256 => uint256[]) private productBatches;

    mapping(bytes32 => bool) private usedBatchCodes;
    mapping(bytes32 => uint256) private batchCodeToId;

    // ==========================================
    // 7. SUPPLY CHAIN ROLES
    // ==========================================

    bytes32 public constant MANUFACTURER_ROLE =
        keccak256("MANUFACTURER_ROLE");

    bytes32 public constant SUPPLIER_ROLE =
        keccak256("SUPPLIER_ROLE");

    bytes32 public constant DISTRIBUTOR_ROLE =
        keccak256("DISTRIBUTOR_ROLE");

    bytes32 public constant RETAILER_ROLE =
        keccak256("RETAILER_ROLE");

    // ==========================================
    // 8. SMART CONTRACT EVENTS
    // ==========================================

    event ProductRegistered(
        uint256 indexed productId,
        string name,
        address indexed manufacturer
    );

    event BatchRegistered(
        uint256 indexed batchId,
        uint256 indexed productId,
        string batchCode,
        address indexed manufacturer
    );

    event BatchStatusUpdated(
        uint256 indexed batchId,
        BatchStatus status,
        string location,
        address indexed updatedBy,
        uint256 timestamp
    );

    event BatchOwnershipTransferred(
        uint256 indexed batchId,
        address indexed previousOwner,
        address indexed newOwner
    );

    // ==========================================
    // 9. ROLE MANAGEMENT
    // ==========================================

    function grantParticipantRole(
        address _account,
        bytes32 _role
    )
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        require(
            _account != address(0),
            "Invalid account address"
        );

        require(
            _role == MANUFACTURER_ROLE ||
            _role == SUPPLIER_ROLE ||
            _role == DISTRIBUTOR_ROLE ||
            _role == RETAILER_ROLE,
            "Invalid participant role"
        );

        _grantRole(_role, _account);
    }

    // ==========================================
    // 10. PRODUCT REGISTRATION
    // ==========================================

    function registerProduct(
        string memory _name,
        string memory _description
    )
        external
        onlyRole(MANUFACTURER_ROLE)
        returns (uint256)
    {
        require(
            bytes(_name).length > 0,
            "Product name required"
        );

        require(
            bytes(_description).length > 0,
            "Description required"
        );

        uint256 productId = nextProductId++;

        products[productId] = Product({
            productId: productId,
            name: _name,
            description: _description,
            manufacturer: msg.sender,
            createdAt: block.timestamp,
            exists: true
        });

        emit ProductRegistered(
            productId,
            _name,
            msg.sender
        );

        return productId;
    }

    // ==========================================
    // 11. PRODUCT RETRIEVAL
    // ==========================================

    function getProduct(
        uint256 _productId
    )
        external
        view
        returns (Product memory)
    {
        require(
            products[_productId].exists,
            "Product not found"
        );

        return products[_productId];
    }

    // ==========================================
    // 12. BATCH REGISTRATION
    // ==========================================

    function registerBatch(
        uint256 _productId,
        string memory _batchCode,
        string memory _location
    )
        external
        onlyRole(MANUFACTURER_ROLE)
        returns (uint256)
    {
        require(
            products[_productId].exists,
            "Product not found"
        );

        require(
            products[_productId].manufacturer == msg.sender,
            "Not the product manufacturer"
        );

        require(
            bytes(_batchCode).length > 0,
            "Batch code required"
        );

        require(
            bytes(_location).length > 0,
            "Location required"
        );

        bytes32 batchCodeHash =
            keccak256(bytes(_batchCode));

        require(
            !usedBatchCodes[batchCodeHash],
            "Batch code already used"
        );

        usedBatchCodes[batchCodeHash] = true;

        uint256 batchId = nextBatchId++;

        batches[batchId] = Batch({
            batchId: batchId,
            productId: _productId,
            batchCode: _batchCode,
            currentOwner: msg.sender,
            status: BatchStatus.Registered,
            createdAt: block.timestamp,
            exists: true
        });

        batchCodeToId[batchCodeHash] = batchId;

        productBatches[_productId].push(batchId);

        // Record initial tracking history.
        batchHistory[batchId].push(
            TrackingEvent({
                status: BatchStatus.Registered,
                location: _location,
                notes: "Batch registered by manufacturer",
                recordedBy: msg.sender,
                timestamp: block.timestamp
            })
        );

        // Record initial ownership.
        batchOwnershipHistory[batchId].push(
            OwnershipEvent({
                previousOwner: address(0),
                newOwner: msg.sender,
                timestamp: block.timestamp
            })
        );

        emit BatchRegistered(
            batchId,
            _productId,
            _batchCode,
            msg.sender
        );

        emit BatchStatusUpdated(
            batchId,
            BatchStatus.Registered,
            _location,
            msg.sender,
            block.timestamp
        );

        return batchId;
    }

    // ==========================================
    // 13. BATCH RETRIEVAL
    // ==========================================

    function getBatch(
        uint256 _batchId
    )
        external
        view
        returns (Batch memory)
    {
        require(
            batches[_batchId].exists,
            "Batch not found"
        );

        return batches[_batchId];
    }

    // ==========================================
    // 14. BATCH LOOKUP BY BATCH CODE
    // ==========================================

    function getBatchByCode(
        string memory _batchCode
    )
        external
        view
        returns (Batch memory)
    {
        bytes32 batchCodeHash =
            keccak256(bytes(_batchCode));

        uint256 batchId = batchCodeToId[batchCodeHash];

        require(
            batchId != 0,
            "Batch not found"
        );

        return batches[batchId];
    }

    // ==========================================
    // 15. BATCH TRACKING HISTORY
    // ==========================================

    function getBatchHistory(
        uint256 _batchId
    )
        external
        view
        returns (TrackingEvent[] memory)
    {
        require(
            batches[_batchId].exists,
            "Batch not found"
        );

        return batchHistory[_batchId];
    }

    // ==========================================
    // 16. BATCH OWNERSHIP HISTORY
    // ==========================================

    function getBatchOwnershipHistory(
        uint256 _batchId
    )
        external
        view
        returns (OwnershipEvent[] memory)
    {
        require(
            batches[_batchId].exists,
            "Batch not found"
        );

        return batchOwnershipHistory[_batchId];
    }

    // ==========================================
    // 17. PRODUCT BATCHES
    // ==========================================

    function getProductBatches(
        uint256 _productId
    )
        external
        view
        returns (uint256[] memory)
    {
        require(
            products[_productId].exists,
            "Product not found"
        );

        return productBatches[_productId];
    }

    // ==========================================
    // 18. BATCH STATUS UPDATE
    // ==========================================

    function updateBatchStatus(
        uint256 _batchId,
        BatchStatus _newStatus,
        string memory _location,
        string memory _notes
    )
        external
    {
        require(
            batches[_batchId].exists,
            "Batch not found"
        );

        Batch storage batch = batches[_batchId];

        require(
            batch.currentOwner == msg.sender,
            "Not the current batch owner"
        );

        require(
            bytes(_location).length > 0,
            "Location required"
        );

        require(
            bytes(_notes).length > 0,
            "Notes required"
        );

        require(
            uint256(_newStatus) ==
            uint256(batch.status) + 1,
            "Invalid status transition"
        );

        if (_newStatus == BatchStatus.AtSupplier) {
            require(
                hasRole(SUPPLIER_ROLE, msg.sender),
                "Supplier role required"
            );
        } else if (_newStatus == BatchStatus.InTransit) {
            require(
                hasRole(SUPPLIER_ROLE, msg.sender),
                "Supplier role required"
            );
        } else if (_newStatus == BatchStatus.AtDistributor) {
            require(
                hasRole(DISTRIBUTOR_ROLE, msg.sender),
                "Distributor role required"
            );
        } else if (_newStatus == BatchStatus.AtRetailer) {
            require(
                hasRole(RETAILER_ROLE, msg.sender),
                "Retailer role required"
            );
        } else if (_newStatus == BatchStatus.Delivered) {
            require(
                hasRole(RETAILER_ROLE, msg.sender),
                "Retailer role required"
            );
        }

        batch.status = _newStatus;

        batchHistory[_batchId].push(
            TrackingEvent({
                status: _newStatus,
                location: _location,
                notes: _notes,
                recordedBy: msg.sender,
                timestamp: block.timestamp
            })
        );

        emit BatchStatusUpdated(
            _batchId,
            _newStatus,
            _location,
            msg.sender,
            block.timestamp
        );
    }

    // ==========================================
    // 19. BATCH OWNERSHIP TRANSFER
    // ==========================================

    function transferBatchOwnership(
        uint256 _batchId,
        address _newOwner
    )
        external
    {
        require(
            batches[_batchId].exists,
            "Batch not found"
        );

        Batch storage batch = batches[_batchId];

        require(
            batch.currentOwner == msg.sender,
            "Not the current batch owner"
        );

        require(
            batch.status != BatchStatus.Delivered,
            "Batch already delivered"
        );

        require(
            _newOwner != address(0),
            "Invalid new owner"
        );

        require(
            _newOwner != msg.sender,
            "Already the current owner"
        );

        if (batch.status == BatchStatus.Registered) {
            require(
                hasRole(SUPPLIER_ROLE, _newOwner),
                "New owner must be a supplier"
            );

        } else if (batch.status == BatchStatus.InTransit) {
            require(
                hasRole(DISTRIBUTOR_ROLE, _newOwner),
                "New owner must be a distributor"
            );

        } else if (batch.status == BatchStatus.AtDistributor) {
            require(
                hasRole(RETAILER_ROLE, _newOwner),
                "New owner must be a retailer"
            );

        } else {
            revert(
                "Ownership transfer not allowed at this stage"
            );
        }

        address previousOwner = batch.currentOwner;

        batch.currentOwner = _newOwner;

        // Record ownership transfer.
        batchOwnershipHistory[_batchId].push(
            OwnershipEvent({
                previousOwner: previousOwner,
                newOwner: _newOwner,
                timestamp: block.timestamp
            })
        );

        emit BatchOwnershipTransferred(
            _batchId,
            previousOwner,
            _newOwner
        );
    }

    // ==========================================
    // 20. CONTRACT CONSTRUCTOR
    // ==========================================

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }
}
