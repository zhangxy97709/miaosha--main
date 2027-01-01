package com.damai.lock;

/**
 * @description: 锁的任务
 * @author: zxy
 **/
@FunctionalInterface
public interface LockTask<V> {
    /**
     * 执行锁的任务
     * @return 结果
     */
    V execute();
}