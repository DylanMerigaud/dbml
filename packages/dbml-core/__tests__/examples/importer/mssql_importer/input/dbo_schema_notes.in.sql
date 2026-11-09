CREATE TABLE dbo.orders (
  id int PRIMARY KEY,
  status nvarchar(255)
);
GO

CREATE TABLE customers (
  id int PRIMARY KEY,
  name nvarchar(255)
);
GO

EXEC sp_addextendedproperty
@name = N'Table_Description',
@value = 'Orders placed by customers',
@level0type = N'Schema', @level0name = 'dbo',
@level1type = N'Table',  @level1name = 'orders';
GO

EXEC sp_addextendedproperty
@name = N'Column_Description',
@value = 'Order status',
@level0type = N'Schema', @level0name = 'dbo',
@level1type = N'Table',  @level1name = 'orders',
@level2type = N'Column', @level2name = 'status';
GO

EXEC sp_addextendedproperty
@name = N'Column_Description',
@value = 'Customer name',
@level0type = N'Schema', @level0name = 'dbo',
@level1type = N'Table',  @level1name = 'customers',
@level2type = N'Column', @level2name = 'name';
GO
