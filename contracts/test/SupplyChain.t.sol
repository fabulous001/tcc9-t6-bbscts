
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.37;

import {Test} from "forge-std/Test.sol";
import {SupplyChain} from "../src/SupplyChain.sol";

contract SupplyChainTest is Test {

    SupplyChain supplyChain;

    address manufacturer = address(1);
    address supplier = address(2);
    address distributor = address(3);
    address retailer = address(4);
    address stranger = address(5);

    // ==========================================
    // 1. SETUP
    // ==========================================

    function setUp() public {
        supplyChain = new SupplyChain();

        supplyChain.grantParticipantRole(
            manufacturer,
            supplyChain.MANUFACTURER_ROLE()
        );

        supplyChain.grantParticipantRole(
            supplier,
            supplyChain.SUPPLIER_ROLE()
        );

        supplyChain.grantParticipantRole(
            distributor,
            supplyChain.DISTRIBUTOR_ROLE()
        );

        supplyChain.grantParticipantRole(
            retailer,
            supplyChain.RETAILER_ROLE()
        );
    }

    // ==========================================
    // 2. HELPER FUNCTIONS
    // ==========================================

    function _registerProduct() internal returns (uint256) {
        vm.prank(manufacturer);

        return supplyChain.registerProduct(
            "Premium Rice",
            "High quality locally processed rice"
        );
    }

    function _registerBatch() internal returns (uint256) {
        uint256 productId = _registerProduct();

        vm.prank(manufacturer);

        return supplyChain.registerBatch(
            productId,
            "RICE-001",
            "Osogbo"
        );
    }

    // Moves a batch from manufacturer to supplier
    // and advances it to InTransit.
    function _moveBatchToInTransit() internal returns (uint256) {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        vm.startPrank(supplier);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Ibadan",
            "Batch received by supplier"
        );

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.InTransit,
            "Ibadan Expressway",
            "Batch dispatched to distributor"
        );

        vm.stopPrank();

        return batchId;
    }

    // Moves a batch to the distributor and records arrival.
    function _moveBatchToAtDistributor() internal returns (uint256) {
        uint256 batchId = _moveBatchToInTransit();

        vm.prank(supplier);
        supplyChain.transferBatchOwnership(batchId, distributor);

        vm.prank(distributor);
        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtDistributor,
            "Lagos Distribution Centre",
            "Batch received by distributor"
        );

        return batchId;
    }

    // Moves a batch to the retailer and marks it delivered.
    function _moveBatchToDelivered() internal returns (uint256) {
        uint256 batchId = _moveBatchToAtDistributor();

        vm.prank(distributor);
        supplyChain.transferBatchOwnership(batchId, retailer);

        vm.startPrank(retailer);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtRetailer,
            "Osogbo Retail Store",
            "Batch received by retailer"
        );

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.Delivered,
            "Customer Location",
            "Batch delivered successfully"
        );

        vm.stopPrank();

        return batchId;
    }

    // ==========================================
    // 3. ROLE MANAGEMENT TESTS
    // ==========================================

    function testAdminIsContractDeployer() public view {
        assertTrue(
            supplyChain.hasRole(
                supplyChain.DEFAULT_ADMIN_ROLE(),
                address(this)
            )
        );
    }

    function testAdminCanAssignManufacturerRole() public view {
        assertTrue(
            supplyChain.hasRole(
                supplyChain.MANUFACTURER_ROLE(),
                manufacturer
            )
        );
    }

    function testUnauthorizedUserCannotAssignRole() public {
        bytes32 manufacturerRole = supplyChain.MANUFACTURER_ROLE();

        vm.prank(stranger);

        (bool success, ) = address(supplyChain).call(
            abi.encodeWithSignature(
                "grantParticipantRole(address,bytes32)",
                stranger,
                manufacturerRole
            )
        );

        assertFalse(success, "Unauthorized user should not assign roles");

        assertFalse(
            supplyChain.hasRole(manufacturerRole, stranger)
        );
    }

    // ==========================================
    // 4. PRODUCT REGISTRATION TESTS
    // ==========================================

    function testManufacturerCanRegisterProduct() public {
        vm.prank(manufacturer);

        uint256 productId = supplyChain.registerProduct(
            "Premium Rice",
            "High quality locally processed rice"
        );

        assertEq(productId, 1);

        SupplyChain.Product memory product =
            supplyChain.getProduct(productId);

        assertEq(product.productId, 1);
        assertEq(product.name, "Premium Rice");
        assertEq(
            product.description,
            "High quality locally processed rice"
        );
        assertEq(product.manufacturer, manufacturer);
        assertTrue(product.exists);
    }

    function testNonManufacturerCannotRegisterProduct() public {
        vm.expectRevert();
        vm.prank(stranger);

        supplyChain.registerProduct(
            "Premium Rice",
            "High quality locally processed rice"
        );
    }

    function testProductNameCannotBeEmpty() public {
        vm.expectRevert(bytes("Product name required"));
        vm.prank(manufacturer);

        supplyChain.registerProduct(
            "",
            "High quality locally processed rice"
        );
    }

    function testProductDescriptionCannotBeEmpty() public {
        vm.expectRevert(bytes("Description required"));
        vm.prank(manufacturer);

        supplyChain.registerProduct(
            "Premium Rice",
            ""
        );
    }

    // ==========================================
    // 5. BATCH REGISTRATION TESTS
    // ==========================================

    function testManufacturerCanRegisterBatch() public {
        uint256 productId = _registerProduct();

        vm.prank(manufacturer);

        uint256 batchId = supplyChain.registerBatch(
            productId,
            "RICE-001",
            "Osogbo"
        );

        assertEq(batchId, 1);

        SupplyChain.Batch memory batch =
            supplyChain.getBatch(batchId);

        assertEq(batch.batchId, 1);
        assertEq(batch.productId, productId);
        assertEq(batch.batchCode, "RICE-001");
        assertEq(batch.currentOwner, manufacturer);
        assertEq(
            uint256(batch.status),
            uint256(SupplyChain.BatchStatus.Registered)
        );
        assertTrue(batch.exists);
    }

    function testBatchRegistrationCreatesInitialHistory() public {
        uint256 productId = _registerProduct();

        vm.prank(manufacturer);

        uint256 batchId = supplyChain.registerBatch(
            productId,
            "RICE-001",
            "Osogbo"
        );

        SupplyChain.TrackingEvent[] memory history =
            supplyChain.getBatchHistory(batchId);

        assertEq(history.length, 1);

        assertEq(
            uint256(history[0].status),
            uint256(SupplyChain.BatchStatus.Registered)
        );

        assertEq(history[0].location, "Osogbo");
        assertEq(
            history[0].notes,
            "Batch registered by manufacturer"
        );
        assertEq(history[0].recordedBy, manufacturer);
        assertGt(history[0].timestamp, 0);
    }

    function testBatchCodeCannotBeReused() public {
        uint256 productId = _registerProduct();

        vm.prank(manufacturer);
        supplyChain.registerBatch(productId, "RICE-001", "Osogbo");

        vm.expectRevert(bytes("Batch code already used"));
        vm.prank(manufacturer);

        supplyChain.registerBatch(productId, "RICE-001", "Ibadan");
    }

    function testNonManufacturerCannotRegisterBatch() public {
        uint256 productId = _registerProduct();

        vm.expectRevert();
        vm.prank(stranger);

        supplyChain.registerBatch(
            productId,
            "RICE-002",
            "Lagos"
        );
    }

    function testAnotherManufacturerCannotRegisterBatchForSomeoneElsesProduct()
        public
    {
        uint256 productId = _registerProduct();

        address otherManufacturer = address(6);

        supplyChain.grantParticipantRole(
            otherManufacturer,
            supplyChain.MANUFACTURER_ROLE()
        );

        vm.expectRevert(bytes("Not the product manufacturer"));
        vm.prank(otherManufacturer);

        supplyChain.registerBatch(
            productId,
            "RICE-003",
            "Ibadan"
        );
    }

    function testBatchCodeCannotBeEmpty() public {
        uint256 productId = _registerProduct();

        vm.expectRevert(bytes("Batch code required"));
        vm.prank(manufacturer);

        supplyChain.registerBatch(productId, "", "Osogbo");
    }

    function testBatchLocationCannotBeEmpty() public {
        uint256 productId = _registerProduct();

        vm.expectRevert(bytes("Location required"));
        vm.prank(manufacturer);

        supplyChain.registerBatch(productId, "RICE-004", "");
    }

    function testProductBatchesReturnsRegisteredBatchIds() public {
        uint256 productId = _registerProduct();

        vm.startPrank(manufacturer);

        supplyChain.registerBatch(productId, "RICE-001", "Osogbo");
        supplyChain.registerBatch(productId, "RICE-002", "Ibadan");

        vm.stopPrank();

        uint256[] memory batchIds =
            supplyChain.getProductBatches(productId);

        assertEq(batchIds.length, 2);
        assertEq(batchIds[0], 1);
        assertEq(batchIds[1], 2);
    }

    // ==========================================
    // 6. BATCH TRACKING AND STATUS UPDATE TESTS
    // ==========================================

    function testSupplierCanUpdateBatchToAtSupplier() public {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        vm.prank(supplier);
        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Ibadan",
            "Batch received by supplier"
        );

        SupplyChain.Batch memory batch = supplyChain.getBatch(batchId);

        assertEq(
            uint256(batch.status),
            uint256(SupplyChain.BatchStatus.AtSupplier)
        );
        assertEq(batch.currentOwner, supplier);
    }

    function testSupplierCanUpdateBatchToInTransit() public {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        vm.startPrank(supplier);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Ibadan",
            "Batch received by supplier"
        );

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.InTransit,
            "Ibadan Expressway",
            "Batch dispatched to distributor"
        );

        vm.stopPrank();

        SupplyChain.Batch memory batch = supplyChain.getBatch(batchId);

        assertEq(
            uint256(batch.status),
            uint256(SupplyChain.BatchStatus.InTransit)
        );
    }

    function testNonOwnerCannotUpdateBatchStatus() public {
        uint256 batchId = _registerBatch();

        vm.expectRevert(bytes("Not the current batch owner"));
        vm.prank(stranger);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Lagos",
            "Unauthorized update"
        );
    }

    function testManufacturerCannotUseSupplierStatusWithoutSupplierRole()
        public
    {
        uint256 batchId = _registerBatch();

        vm.expectRevert(bytes("Supplier role required"));
        vm.prank(manufacturer);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Osogbo",
            "Attempted supplier update"
        );
    }

    function testBatchCannotSkipTrackingStatus() public {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        vm.expectRevert(bytes("Invalid status transition"));
        vm.prank(supplier);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.InTransit,
            "Ibadan",
            "Attempted to skip supplier stage"
        );
    }

    function testBatchLocationCannotBeEmptyDuringUpdate() public {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        vm.expectRevert(bytes("Location required"));
        vm.prank(supplier);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "",
            "Batch received"
        );
    }

    function testBatchNotesCannotBeEmptyDuringUpdate() public {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        vm.expectRevert(bytes("Notes required"));
        vm.prank(supplier);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Ibadan",
            ""
        );
    }

    function testBatchTrackingHistoryRecordsStatusUpdates() public {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        vm.prank(supplier);
        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Ibadan",
            "Batch received by supplier"
        );

        SupplyChain.TrackingEvent[] memory history =
            supplyChain.getBatchHistory(batchId);

        assertEq(history.length, 2);

        assertEq(
            uint256(history[1].status),
            uint256(SupplyChain.BatchStatus.AtSupplier)
        );

        assertEq(history[1].location, "Ibadan");
        assertEq(
            history[1].notes,
            "Batch received by supplier"
        );
        assertEq(history[1].recordedBy, supplier);
    }

    // ==========================================
    // 7. OWNERSHIP TRANSFER TESTS
    // ==========================================

    function testManufacturerCanTransferBatchToSupplier() public {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        SupplyChain.Batch memory batch = supplyChain.getBatch(batchId);

        assertEq(batch.currentOwner, supplier);
    }

    function testSupplierCanTransferBatchToDistributor() public {
        uint256 batchId = _moveBatchToInTransit();

        vm.prank(supplier);
        supplyChain.transferBatchOwnership(batchId, distributor);

        SupplyChain.Batch memory batch = supplyChain.getBatch(batchId);

        assertEq(batch.currentOwner, distributor);
        assertEq(
            uint256(batch.status),
            uint256(SupplyChain.BatchStatus.InTransit)
        );
    }

    function testDistributorCanTransferBatchToRetailer() public {
        uint256 batchId = _moveBatchToAtDistributor();

        vm.prank(distributor);
        supplyChain.transferBatchOwnership(batchId, retailer);

        SupplyChain.Batch memory batch = supplyChain.getBatch(batchId);

        assertEq(batch.currentOwner, retailer);
        assertEq(
            uint256(batch.status),
            uint256(SupplyChain.BatchStatus.AtDistributor)
        );
    }

    function testNonOwnerCannotTransferBatch() public {
        uint256 batchId = _registerBatch();

        vm.expectRevert(bytes("Not the current batch owner"));
        vm.prank(stranger);

        supplyChain.transferBatchOwnership(batchId, supplier);
    }

    function testCannotTransferBatchToAddressWithoutRequiredRole() public {
        uint256 batchId = _registerBatch();

        vm.expectRevert(bytes("New owner must be a supplier"));
        vm.prank(manufacturer);

        supplyChain.transferBatchOwnership(batchId, stranger);
    }

    function testCannotTransferBatchToZeroAddress() public {
        uint256 batchId = _registerBatch();

        vm.expectRevert(bytes("Invalid new owner"));
        vm.prank(manufacturer);

        supplyChain.transferBatchOwnership(batchId, address(0));
    }

    function testCannotTransferBatchToCurrentOwner() public {
        uint256 batchId = _registerBatch();

        vm.expectRevert(bytes("Already the current owner"));
        vm.prank(manufacturer);

        supplyChain.transferBatchOwnership(batchId, manufacturer);
    }

    function testCannotTransferBatchAtInvalidStage() public {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        vm.prank(supplier);
        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Ibadan",
            "Batch received by supplier"
        );

        vm.expectRevert(
            bytes("Ownership transfer not allowed at this stage")
        );

        vm.prank(supplier);
        supplyChain.transferBatchOwnership(batchId, distributor);
    }

    function testDeliveredBatchCannotBeTransferred() public {
        uint256 batchId = _moveBatchToDelivered();

        vm.expectRevert(bytes("Batch already delivered"));
        vm.prank(retailer);

        supplyChain.transferBatchOwnership(batchId, supplier);
    }

    function testCompleteSupplyChainJourney() public {
        uint256 batchId = _registerBatch();

        // Manufacturer transfers the batch to supplier.
        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        // Supplier receives and dispatches the batch.
        vm.startPrank(supplier);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtSupplier,
            "Ibadan",
            "Batch received by supplier"
        );

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.InTransit,
            "Ibadan Expressway",
            "Batch dispatched to distributor"
        );

        vm.stopPrank();

        // Supplier transfers the batch to distributor.
        vm.prank(supplier);
        supplyChain.transferBatchOwnership(batchId, distributor);

        // Distributor receives the batch.
        vm.prank(distributor);
        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtDistributor,
            "Lagos Distribution Centre",
            "Batch received by distributor"
        );

        // Distributor transfers the batch to retailer.
        vm.prank(distributor);
        supplyChain.transferBatchOwnership(batchId, retailer);

        // Retailer receives and delivers the batch.
        vm.startPrank(retailer);

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.AtRetailer,
            "Osogbo Retail Store",
            "Batch received by retailer"
        );

        supplyChain.updateBatchStatus(
            batchId,
            SupplyChain.BatchStatus.Delivered,
            "Customer Location",
            "Batch delivered successfully"
        );

        vm.stopPrank();

        // Verify the final batch details.
        SupplyChain.Batch memory batch = supplyChain.getBatch(batchId);

        assertEq(batch.currentOwner, retailer);
        assertEq(
            uint256(batch.status),
            uint256(SupplyChain.BatchStatus.Delivered)
        );

        // Verify the complete tracking history.
        SupplyChain.TrackingEvent[] memory history =
            supplyChain.getBatchHistory(batchId);

        assertEq(history.length, 6);

        assertEq(
            uint256(history[5].status),
            uint256(SupplyChain.BatchStatus.Delivered)
        );

        assertEq(history[5].recordedBy, retailer);
        assertEq(history[5].location, "Customer Location");

        // Verify the complete ownership history.
        SupplyChain.OwnershipEvent[] memory ownershipHistory =
            supplyChain.getBatchOwnershipHistory(batchId);

        assertEq(ownershipHistory.length, 4);

        // Initial ownership: manufacturer.
        assertEq(ownershipHistory[0].previousOwner, address(0));
        assertEq(ownershipHistory[0].newOwner, manufacturer);

        // Manufacturer transfers to supplier.
        assertEq(ownershipHistory[1].previousOwner, manufacturer);
        assertEq(ownershipHistory[1].newOwner, supplier);

        // Supplier transfers to distributor.
        assertEq(ownershipHistory[2].previousOwner, supplier);
        assertEq(ownershipHistory[2].newOwner, distributor);

        // Distributor transfers to retailer.
        assertEq(ownershipHistory[3].previousOwner, distributor);
        assertEq(ownershipHistory[3].newOwner, retailer);
    }

    // ==========================================
    // 8. OWNERSHIP HISTORY TESTS
    // ==========================================

    function testBatchRegistrationCreatesInitialOwnershipHistory()
        public
    {
        uint256 batchId = _registerBatch();

        SupplyChain.OwnershipEvent[] memory history =
            supplyChain.getBatchOwnershipHistory(batchId);

        assertEq(history.length, 1);

        assertEq(history[0].previousOwner, address(0));
        assertEq(history[0].newOwner, manufacturer);
        assertGt(history[0].timestamp, 0);
    }

    function testManufacturerToSupplierOwnershipTransferIsRecorded()
        public
    {
        uint256 batchId = _registerBatch();

        vm.prank(manufacturer);
        supplyChain.transferBatchOwnership(batchId, supplier);

        SupplyChain.OwnershipEvent[] memory history =
            supplyChain.getBatchOwnershipHistory(batchId);

        assertEq(history.length, 2);

        assertEq(history[1].previousOwner, manufacturer);
        assertEq(history[1].newOwner, supplier);
        assertGt(history[1].timestamp, 0);
    }

    function testSupplierToDistributorOwnershipTransferIsRecorded()
        public
    {
        uint256 batchId = _moveBatchToInTransit();

        vm.prank(supplier);
        supplyChain.transferBatchOwnership(batchId, distributor);

        SupplyChain.OwnershipEvent[] memory history =
            supplyChain.getBatchOwnershipHistory(batchId);

        assertEq(history.length, 3);

        assertEq(history[2].previousOwner, supplier);
        assertEq(history[2].newOwner, distributor);
        assertGt(history[2].timestamp, 0);
    }

    function testDistributorToRetailerOwnershipTransferIsRecorded()
        public
    {
        uint256 batchId = _moveBatchToAtDistributor();

        vm.prank(distributor);
        supplyChain.transferBatchOwnership(batchId, retailer);

        SupplyChain.OwnershipEvent[] memory history =
            supplyChain.getBatchOwnershipHistory(batchId);

        assertEq(history.length, 4);

        assertEq(history[3].previousOwner, distributor);
        assertEq(history[3].newOwner, retailer);
        assertGt(history[3].timestamp, 0);
    }

    function testCannotGetOwnershipHistoryForNonexistentBatch()
        public
    {
        vm.expectRevert(bytes("Batch not found"));

        supplyChain.getBatchOwnershipHistory(999);
    }

    // ==========================================
    // 9. BATCH AUTHENTICITY VERIFICATION TESTS
    // ==========================================

    function testBatchCanBeFoundUsingBatchCode() public {
        uint256 batchId = _registerBatch();

        SupplyChain.Batch memory batch =
            supplyChain.getBatchByCode("RICE-001");

        assertEq(batch.batchId, batchId);
        assertEq(batch.batchCode, "RICE-001");
        assertTrue(batch.exists);
    }

    function testBatchCodeLookupReturnsCorrectProductDetails() public {
        uint256 batchId = _registerBatch();

        SupplyChain.Batch memory batch =
            supplyChain.getBatchByCode("RICE-001");

        SupplyChain.Product memory product =
            supplyChain.getProduct(batch.productId);

        assertEq(batch.batchId, batchId);
        assertEq(product.name, "Premium Rice");
        assertEq(product.manufacturer, manufacturer);
        assertEq(batch.currentOwner, manufacturer);
    }

    function testUnknownBatchCodeCannotBeVerified() public {
        vm.expectRevert(bytes("Batch not found"));

        supplyChain.getBatchByCode("UNKNOWN-999");
    }

    function testEmptyBatchCodeCannotBeVerified() public {
        vm.expectRevert(bytes("Batch not found"));

        supplyChain.getBatchByCode("");
    }
}
