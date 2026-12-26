#pragma once
#include <cstdint>
#include <optional>
#include <string>
#include <unordered_map>
#include <vector>

namespace warehouse {

enum class RobotState { Idle, Moving, Picking, Charging, WaitingResource, Offline, Failed };
enum class OrderState { Created, Running, Waiting, Completed, Canceled, Failed };

struct Position { double x{}; double y{}; };
struct Robot { std::string id; Position position; double battery{100}; RobotState state{RobotState::Idle}; std::string order_id; };
struct Order { std::string id; std::string sku; int quantity{1}; OrderState state{OrderState::Created}; std::string robot_id; int step{}; };
struct Resource { std::string id; std::optional<std::string> owner; std::vector<std::string> waiters; };

class WarehouseWorld {
public:
  explicit WarehouseWorld(uint64_t seed = 1);
  void addRobot(std::string id, Position position);
  void addResource(std::string id);
  bool submitOrder(std::string id, std::string sku, int quantity);
  bool assignRobot(const std::string& order_id, const std::string& robot_id);
  bool requestResource(const std::string& order_id, const std::string& resource_id);
  void releaseResource(const std::string& order_id, const std::string& resource_id);
  void moveRobot(const std::string& robot_id, Position destination, double distance);
  void advance(uint64_t milliseconds);
  bool cancelOrder(const std::string& order_id);
  const std::unordered_map<std::string, Robot>& robots() const { return robots_; }
  const std::unordered_map<std::string, Order>& orders() const { return orders_; }
  const std::unordered_map<std::string, Resource>& resources() const { return resources_; }
  uint64_t now() const { return now_ms_; }
  std::string snapshotJson() const;

private:
  uint64_t seed_;
  uint64_t now_ms_{};
  std::unordered_map<std::string, Robot> robots_;
  std::unordered_map<std::string, Order> orders_;
  std::unordered_map<std::string, Resource> resources_;
};

} // namespace warehouse
