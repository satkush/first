import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';
import { generateId } from '@/lib/utils';
import { Chat } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      );
    }

    const userId = getUserFromToken(token);
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    const chats = db.getUserChats(userId);

    return NextResponse.json({
      success: true,
      data: chats,
    });
  } catch (error) {
    console.error('Get chats error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      );
    }

    const userId = getUserFromToken(token);
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { participantId, type = 'private' } = body;

    if (!participantId) {
      return NextResponse.json(
        { success: false, message: 'Participant ID is required' },
        { status: 400 }
      );
    }

    const existingChat = db.findPrivateChat(userId, participantId);
    if (existingChat) {
      return NextResponse.json({
        success: true,
        data: existingChat,
      });
    }

    const newChat: Chat = {
      id: generateId(),
      type,
      participants: [userId, participantId],
      unreadCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    db.createChat(newChat);

    return NextResponse.json({
      success: true,
      data: newChat,
    });
  } catch (error) {
    console.error('Create chat error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
