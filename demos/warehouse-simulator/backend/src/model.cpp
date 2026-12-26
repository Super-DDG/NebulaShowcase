#include "warehouse/model.hpp"
#include <algorithm>
#include <iomanip>
#include <sstream>
#include <stdexcept>

namespace warehouse {
WarehouseWorld::WarehouseWorld(uint64_t seed) : seed_(seed) {}
void WarehouseWorld::addRobot(std::string id, Position position) { if (robots_.count(id)) throw std::invalid_argument("duplicate robot"); robots_.emplace(id, Robot{id, position}); }
void WarehouseWorld::addResource(std::string id) { if (resources_.count(id)) throw std::invalid_argument("duplicate resource"); resources_.emplace(id, Resource{id}); }
bool WarehouseWorld::submitOrder(std::string id, std::string sku, int quantity) { if (quantity <= 0 || orders_.count(id)) return false; orders_.emplace(id, Order{id, std::move(sku), quantity}); return true; }
bool WarehouseWorld::assignRobot(const std::string& order_id, const std::string& robot_id) { auto oi=orders_.find(order_id); auto ri=robots_.find(robot_id); if (oi==orders_.end()||ri==robots_.end()||!ri->second.order_id.empty()) return false; oi->second.robot_id=robot_id; oi->second.state=OrderState::Running; ri->second.order_id=order_id; ri->second.state=RobotState::Moving; return true; }
bool WarehouseWorld::requestResource(const std::string& order_id, const std::string& resource_id) { auto oi=orders_.find(order_id); auto r=resources_.find(resource_id); if(oi==orders_.end()||r==resources_.end()) return false; if(!r->second.owner){r->second.owner=order_id;return true;} if(std::find(r->second.waiters.begin(),r->second.waiters.end(),order_id)==r->second.waiters.end()) r->second.waiters.push_back(order_id); oi->second.state=OrderState::Waiting; return false; }
void WarehouseWorld::releaseResource(const std::string& order_id,const std::string& resource_id){auto r=resources_.find(resource_id);if(r==resources_.end()||!r->second.owner||*r->second.owner!=order_id)return;r->second.owner.reset();if(!r->second.waiters.empty()){r->second.owner=r->second.waiters.front();r->second.waiters.erase(r->second.waiters.begin());auto o=orders_.find(*r->second.owner);if(o!=orders_.end())o->second.state=OrderState::Running;}}
void WarehouseWorld::moveRobot(const std::string& robot_id,Position destination,double distance){auto r=robots_.find(robot_id);if(r==robots_.end())return;r->second.position=destination;r->second.battery=std::max(0.0,r->second.battery-distance*.4);r->second.state=RobotState::Moving;}
void WarehouseWorld::advance(uint64_t milliseconds){now_ms_+=milliseconds;for(auto& [id,r]:robots_)if(r.state==RobotState::Moving&&r.battery<15)r.state=RobotState::Charging;}
bool WarehouseWorld::cancelOrder(const std::string& order_id){auto o=orders_.find(order_id);if(o==orders_.end()||o->second.state==OrderState::Completed)return false;o->second.state=OrderState::Canceled;if(!o->second.robot_id.empty()){auto r=robots_.find(o->second.robot_id);if(r!=robots_.end()){r->second.order_id.clear();r->second.state=RobotState::Idle;}}for(auto& [id,res]:resources_)if(res.owner&&*res.owner==order_id)releaseResource(order_id,id);return true;}
std::string WarehouseWorld::snapshotJson() const {std::ostringstream out;out<<"{\"time_ms\":"<<now_ms_<<",\"robots\":[";bool first=true;for(const auto& [id,r]:robots_){if(!first)out<<',';first=false;out<<"{\"id\":\""<<id<<"\",\"x\":"<<std::fixed<<std::setprecision(2)<<r.position.x<<",\"y\":"<<r.position.y<<",\"battery\":"<<r.battery<<"}";}out<<"],\"orders\":[";first=true;for(const auto& [id,o]:orders_){if(!first)out<<',';first=false;out<<"{\"id\":\""<<id<<"\",\"robot_id\":\""<<o.robot_id<<"\",\"step\":"<<o.step<<"}";}return out<<"]}" , out.str();}
} // namespace warehouse
