#include "warehouse/model.hpp"
#include "warehouse/nebula_workflow.hpp"
#include <nebulabt/core/engine.hpp>
#include <nebulabt/sdk/action.hpp>
#include <iostream>
#include <memory>

namespace warehouse::nebula_demo {
using namespace nebulabt;

class ReserveRobot final : public NebulaAction {
 public:
  explicit ReserveRobot(std::shared_ptr<WarehouseWorld> world) : world_(std::move(world)) {}
  BT::PortsList providedPorts() const override { return {BT::InputPort<std::string>("order_id"), BT::InputPort<std::string>("robot_id")}; }
  BT::NodeStatus start(NebulaCtx& ctx, const Done&) override {
    return world_->assignRobot(ctx.in<std::string>("order_id"), ctx.in<std::string>("robot_id"))
      ? BT::NodeStatus::SUCCESS : BT::NodeStatus::FAILURE;
  }
 private: std::shared_ptr<WarehouseWorld> world_;
};

class NavigateRobot final : public NebulaAction {
 public:
  explicit NavigateRobot(std::shared_ptr<WarehouseWorld> world) : world_(std::move(world)) {}
  BT::PortsList providedPorts() const override { return {BT::InputPort<std::string>("robot_id"), BT::InputPort<double>("x"), BT::InputPort<double>("y")}; }
  BT::NodeStatus start(NebulaCtx& ctx, const Done&) override {
    world_->moveRobot(ctx.in<std::string>("robot_id"), {ctx.in<double>("x"), ctx.in<double>("y")}, 3.0);
    return BT::NodeStatus::SUCCESS;
  }
 private: std::shared_ptr<WarehouseWorld> world_;
};

class AcquireResource final : public NebulaAction {
 public:
  explicit AcquireResource(std::shared_ptr<WarehouseWorld> world) : world_(std::move(world)) {}
  BT::PortsList providedPorts() const override { return {BT::InputPort<std::string>("order_id"), BT::InputPort<std::string>("resource_id")}; }
  BT::NodeStatus start(NebulaCtx& ctx, const Done&) override {
    return world_->requestResource(ctx.in<std::string>("order_id"), ctx.in<std::string>("resource_id"))
      ? BT::NodeStatus::SUCCESS : BT::NodeStatus::FAILURE;
  }
 private: std::shared_ptr<WarehouseWorld> world_;
};

class ReleaseResource final : public NebulaAction {
 public:
  explicit ReleaseResource(std::shared_ptr<WarehouseWorld> world) : world_(std::move(world)) {}
  BT::PortsList providedPorts() const override { return {BT::InputPort<std::string>("order_id"), BT::InputPort<std::string>("resource_id")}; }
  BT::NodeStatus start(NebulaCtx& ctx, const Done&) override {
    world_->releaseResource(ctx.in<std::string>("order_id"), ctx.in<std::string>("resource_id"));
    return BT::NodeStatus::SUCCESS;
  }
 private: std::shared_ptr<WarehouseWorld> world_;
};

class PickItems final : public NebulaAction {
 public: explicit PickItems(std::shared_ptr<WarehouseWorld>) {}
  BT::PortsList providedPorts() const override { return {BT::InputPort<std::string>("order_id")}; }
  BT::NodeStatus start(NebulaCtx&, const Done&) override { return BT::NodeStatus::SUCCESS; }
};
class CompleteOrder final : public NebulaAction {
 public: explicit CompleteOrder(std::shared_ptr<WarehouseWorld>) {}
  BT::PortsList providedPorts() const override { return {BT::InputPort<std::string>("order_id")}; }
  BT::NodeStatus start(NebulaCtx&, const Done&) override { return BT::NodeStatus::SUCCESS; }
};

// Host integration point. The simulator owns the world; NebulaBT owns task lifecycle.
void registerWarehouseActions(Engine& engine, std::shared_ptr<WarehouseWorld> world) {
  engine.registerAction("ReserveRobot", std::make_shared<ReserveRobot>(world));
  engine.registerAction("NavigateRobot", std::make_shared<NavigateRobot>(world));
  engine.registerAction("AcquireResource", std::make_shared<AcquireResource>(world));
  engine.registerAction("ReleaseResource", std::make_shared<ReleaseResource>(world));
  engine.registerAction("PickItems", std::make_shared<PickItems>(world));
  engine.registerAction("CompleteOrder", std::make_shared<CompleteOrder>(world));
}
}  // namespace warehouse::nebula_demo
