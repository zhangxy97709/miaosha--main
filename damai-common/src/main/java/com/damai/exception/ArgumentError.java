package com.damai.exception;

import lombok.Data;

/**
 * @description: 参数错误
 * @author: zxy
 **/
@Data
public class ArgumentError {
	
	private String argumentName;
	
	private String message;
}
