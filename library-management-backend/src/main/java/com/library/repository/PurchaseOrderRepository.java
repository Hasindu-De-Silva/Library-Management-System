package com.library.repository;

import com.library.model.entity.PurchaseOrder;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseOrderRepository extends MongoRepository<PurchaseOrder, String> {
    List<PurchaseOrder> findByVendorId(String vendorId);
    List<PurchaseOrder> findByDepartment(String department);
    List<PurchaseOrder> findByCategory(String category);
}
