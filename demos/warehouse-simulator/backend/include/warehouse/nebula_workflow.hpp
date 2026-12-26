#pragma once
#include <memory>
namespace nebulabt { class Engine; }
namespace warehouse { class WarehouseWorld; namespace nebula_demo {
void registerWarehouseActions(nebulabt::Engine& engine, std::shared_ptr<WarehouseWorld> world);
}}
